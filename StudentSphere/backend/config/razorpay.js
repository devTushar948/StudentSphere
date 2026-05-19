import Razorpay from "razorpay";

// Lazy initialization: only create the Razorpay instance when actually needed
let razorpayInstance = null;

export default function getRazorpay() {
  if (!razorpayInstance) {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    console.log("🔍 Razorpay Initialization:");
    console.log("  Key ID:", keyId ? "✅ Set" : "❌ Missing");
    console.log("  Key Secret:", keySecret ? "✅ Set" : "❌ Missing");

    if (!keyId || !keySecret) {
      console.error("❌ Razorpay credentials missing");
      return null; // Will be handled by caller
    }

    try {
      razorpayInstance = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });
      console.log("✅ Razorpay instance created successfully");
    } catch (error) {
      console.error("❌ Failed to create Razorpay instance:", error.message);
      return null;
    }
  }
  return razorpayInstance;
}