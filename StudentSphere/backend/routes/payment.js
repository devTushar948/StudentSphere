import { Router } from "express";
import mongoose from "mongoose";
import crypto from "crypto";
import getRazorpay from "../config/razorpay.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { verifyToken } from "../utils/jwtUtils.js";
import PaymentRecord from "../model/PaymentRecord.js";
import MentorSession from "../model/MentorSession.js";

const router = Router();

// Middleware to check auth but don't fail if missing (for testing)
const optionalAuth = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (token) {
      const decoded = verifyToken(token);
      req.user = decoded;
    } else {
      // Allow requests without token for testing
      req.user = { id: "guest_user_" + Date.now(), email: "guest@test.com" };
    }
    next();
  } catch (error) {
    // If token is invalid, still allow with guest user
    req.user = { id: "guest_user_" + Date.now(), email: "guest@test.com" };
    next();
  }
};

router.post("/create-order", optionalAuth, async (req, res) => {
  try {
    const { amount, sessionId, currency = "INR" } = req.body;
    const numericAmount = Number(amount);

    console.log("Payment Order Request:", { amount, sessionId, userId: req.user?.id });

    if (!numericAmount || numericAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid amount is required",
      });
    }

    const razorpay = getRazorpay();
    if (!razorpay) {
      console.error("Razorpay instance is null");
      return res.status(500).json({
        success: false,
        message: "Razorpay is not configured on the server",
      });
    }

    const studentId = req.user?.id || "guest_user";
    // Receipt must be max 40 chars for Razorpay
    const shortId = sessionId ? sessionId.substring(0, 15) : `s_${Date.now().toString().slice(-8)}`;
    const receipt = `rcpt_${shortId}_${Math.random().toString(36).substr(2, 5)}`;
    const hasValidSessionId = Boolean(sessionId && mongoose.Types.ObjectId.isValid(sessionId));
    const existingSession = hasValidSessionId ? await MentorSession.findById(sessionId).select("session_fee") : null;
    const payableAmount = Number(existingSession?.session_fee ?? numericAmount);

    console.log("Creating Razorpay order:", { amount: Math.round(payableAmount * 100), currency, receipt });

    const order = await razorpay.orders.create({
      amount: Math.round(payableAmount * 100),
      currency,
      receipt,
      payment_capture: 1,
      notes: {
        sessionId: sessionId || "direct_payment",
        studentId: studentId,
        email: req.user?.email || "test@example.com",
      },
    });

    console.log("✅ Razorpay Order Created:", { orderId: order.id, amount: order.amount });

    // Only update PaymentRecord if sessionId exists
    if (hasValidSessionId) {
      try {
        await PaymentRecord.findOneAndUpdate(
          { mentor_session_id: sessionId },
          {
            gateway_reference: order.id,
            amount: payableAmount,
            currency,
            payment_method: "Razorpay",
            payment_status: "Pending",
            student_id: studentId,
          },
          { upsert: true, new: true }
        );
        console.log("PaymentRecord updated for session:", sessionId);
      } catch (recordError) {
        console.warn("⚠️  Warning: Could not update PaymentRecord:", recordError.message);
      }
    }

    return res.status(200).json({
      success: true,
      order,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("❌ Error creating Razorpay order:");
    console.error("  Error Object:", JSON.stringify(error, null, 2));
    console.error("  Message:", error?.message || error?.toString());
    console.error("  Status Code:", error?.statusCode);
    return res.status(500).json({
      success: false,
      message: "Failed to create payment order",
      error: error?.message || error?.toString(),
      details: error?.error || error?.response,
    });
  }
});

router.post("/verify-payment", optionalAuth, async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      sessionId,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Payment verification data is required",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }
    const hasValidSessionId = Boolean(sessionId && mongoose.Types.ObjectId.isValid(sessionId));

    // Fetch payment details from Razorpay to ensure final state (and capture if still authorized)
    const razorpay = getRazorpay();
    let paymentDetails = null;
    try {
      paymentDetails = await razorpay.payments.fetch(razorpay_payment_id);
      console.log("Razorpay payment fetched:", { id: paymentDetails.id, status: paymentDetails.status });
    } catch (fetchErr) {
      console.warn("Could not fetch Razorpay payment details:", fetchErr?.message || fetchErr);
    }

    // If payment is authorized but not captured, attempt to capture it server-side.
    let finalStatus = paymentDetails?.status || "unknown";
    if (paymentDetails && paymentDetails.status === "authorized") {
      try {
        const captureResp = await razorpay.payments.capture(razorpay_payment_id, paymentDetails.amount);
        finalStatus = captureResp?.status || finalStatus;
        console.log("Razorpay payment captured:", { id: captureResp.id, status: finalStatus });
      } catch (capErr) {
        console.error("Failed to capture Razorpay payment:", capErr?.message || capErr);
        // If capture fails, mark payment as failed in records and return error to client
        await PaymentRecord.findOneAndUpdate(
          hasValidSessionId ? { mentor_session_id: sessionId } : { gateway_reference: razorpay_order_id },
          {
            payment_status: "Failed",
            transaction_id: razorpay_payment_id,
            gateway_reference: razorpay_order_id,
            paid_at: new Date(),
            payment_method: "Razorpay",
          },
          { new: true }
        ).catch(() => null);

        return res.status(502).json({
          success: false,
          message: "Payment could not be captured on the gateway",
          error: capErr?.message || String(capErr),
        });
      }
    }

    // Determine final payment status mapping
    const statusMapping = {
      captured: "Completed",
      authorized: "Authorized",
      failed: "Failed",
      refunded: "Refunded",
      unknown: "Pending",
    };

    const mappedStatus = statusMapping[finalStatus] || "Pending";

    const paymentRecord = await PaymentRecord.findOneAndUpdate(
      hasValidSessionId ? { mentor_session_id: sessionId } : { gateway_reference: razorpay_order_id },
      {
        payment_status: mappedStatus,
        transaction_id: razorpay_payment_id,
        gateway_reference: razorpay_order_id,
        paid_at: finalStatus === "captured" ? new Date() : undefined,
        payment_method: "Razorpay",
      },
      { upsert: true, new: true }
    );

    if (hasValidSessionId && mappedStatus === "Completed") {
      await MentorSession.findByIdAndUpdate(sessionId, {
        payment_status: "Completed",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      data: paymentRecord,
    });
  } catch (error) {
    console.error("Error verifying Razorpay payment:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to verify payment",
      error: error.message,
    });
  }
});

// Check payment status and attempt recovery/capture if needed
router.post("/check-status", optionalAuth, async (req, res) => {
  try {
    const { razorpay_payment_id, razorpay_order_id, sessionId } = req.body;

    if (!razorpay_payment_id || !razorpay_order_id) {
      return res.status(400).json({
        success: false,
        message: "Payment ID and Order ID are required",
      });
    }

    const razorpay = getRazorpay();
    if (!razorpay) {
      return res.status(500).json({
        success: false,
        message: "Razorpay is not configured",
      });
    }

    let paymentDetails = null;
    try {
      paymentDetails = await razorpay.payments.fetch(razorpay_payment_id);
      console.log("Payment status check:", { id: paymentDetails.id, status: paymentDetails.status });
    } catch (fetchErr) {
      console.error("Failed to fetch payment:", fetchErr?.message);
      return res.status(500).json({
        success: false,
        message: "Could not fetch payment details",
        error: fetchErr?.message,
      });
    }

    // If authorized, try to capture
    if (paymentDetails?.status === "authorized") {
      try {
        const captureResp = await razorpay.payments.capture(razorpay_payment_id, paymentDetails.amount);
        console.log("Recovery capture successful:", { id: captureResp.id, status: captureResp.status });
        
        // Update records after successful capture
        const hasValidSessionId = Boolean(sessionId && mongoose.Types.ObjectId.isValid(sessionId));
        await PaymentRecord.findOneAndUpdate(
          hasValidSessionId ? { mentor_session_id: sessionId } : { gateway_reference: razorpay_order_id },
          {
            payment_status: "Completed",
            transaction_id: razorpay_payment_id,
            gateway_reference: razorpay_order_id,
            paid_at: new Date(),
            payment_method: "Razorpay",
          },
          { upsert: true, new: true }
        ).catch(() => null);

        if (hasValidSessionId) {
          await MentorSession.findByIdAndUpdate(sessionId, {
            payment_status: "Completed",
          }).catch(() => null);
        }

        return res.status(200).json({
          success: true,
          message: "Payment recovered and captured successfully",
          status: "Completed",
          data: { paymentId: razorpay_payment_id, orderId: razorpay_order_id },
        });
      } catch (capErr) {
        console.error("Recovery capture failed:", capErr?.message);
        return res.status(502).json({
          success: false,
          message: "Payment is authorized but could not be captured",
          status: paymentDetails.status,
          error: capErr?.message,
          hint: "Contact support or try a different payment method",
        });
      }
    }

    // Return current status if already captured or in other state
    const statusMap = {
      captured: "Completed",
      authorized: "Authorized",
      failed: "Failed",
      refunded: "Refunded",
    };

    return res.status(200).json({
      success: paymentDetails?.status === "captured",
      message: `Payment status: ${paymentDetails?.status}`,
      status: statusMap[paymentDetails?.status] || paymentDetails?.status,
      data: {
        paymentId: paymentDetails?.id,
        orderId: razorpay_order_id,
        razorpayStatus: paymentDetails?.status,
        amount: paymentDetails?.amount,
      },
    });
  } catch (error) {
    console.error("Error checking payment status:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to check payment status",
      error: error.message,
    });
  }
});

export default router;