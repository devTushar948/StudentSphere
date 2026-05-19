import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import User from "../model/User.js";
import { sendPasswordResetOtpEmail } from "../utils/mailer.js";

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const OTP_LENGTH = 6;
const MAX_OTP_ATTEMPTS = 5;
const MIN_PASSWORD_LENGTH = 8;

// Generate 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Hash OTP for storage
const hashOTP = (otp) => {
  return crypto.createHash("sha256").update(otp).digest("hex");
};

const isValidPassword = (password) =>
  typeof password === "string" && password.trim().length >= MIN_PASSWORD_LENGTH;

// Step 1: Request password reset - sends OTP to email
export const requestPasswordResetOtp = async (req, res) => {
  try {
    const email = req.body?.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      console.log(`⚠️  Password reset requested for non-existent email: ${email}`);
      return res.status(404).json({ 
        message: "This email is not registered with us. Please check and try again." 
      });
    }

    const otp = generateOTP();
    const hashedOtp = hashOTP(otp);

    user.passwordResetOtp = hashedOtp;
    user.passwordResetOtpExpires = new Date(Date.now() + OTP_TTL_MS);
    user.passwordResetOtpAttempts = 0;
    await user.save();

    console.log(`📧 Sending password reset OTP to ${user.email}`);
    
    await sendPasswordResetOtpEmail({
      to: user.email,
      name: user.name,
      role: user.role,
      otp,
    });

    console.log(`✅ Password reset OTP sent to ${user.email}`);
    return res.status(200).json({
      message: "OTP sent successfully",
      email: user.email,
      role: user.role,
      otpLength: OTP_LENGTH,
    });
  } catch (error) {
    console.error("❌ Request password reset OTP error:", error);
    return res.status(500).json({
      message: error.message || "Failed to send OTP",
    });
  }
};

// Step 2: Verify OTP
export const verifyPasswordResetOtp = async (req, res) => {
  try {
    const email = req.body?.email?.trim().toLowerCase();
    const otp = req.body?.otp?.trim();

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const user = await User.findOne({ email }).select(
      "+passwordResetOtp +passwordResetOtpExpires +passwordResetOtpAttempts"
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if OTP exists and is not expired
    if (!user.passwordResetOtp || !user.passwordResetOtpExpires) {
      console.log(`⚠️  No OTP found for user: ${email}`);
      return res.status(400).json({
        message: "OTP not requested or has expired. Please request a new OTP.",
      });
    }

    if (new Date() > user.passwordResetOtpExpires) {
      console.log(`⚠️  OTP expired for user: ${email}`);
      user.passwordResetOtp = null;
      user.passwordResetOtpExpires = null;
      user.passwordResetOtpAttempts = 0;
      await user.save();

      return res.status(400).json({
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    // Check attempt limit
    if (user.passwordResetOtpAttempts >= MAX_OTP_ATTEMPTS) {
      console.log(`⚠️  Max OTP attempts exceeded for user: ${email}`);
      user.passwordResetOtp = null;
      user.passwordResetOtpExpires = null;
      user.passwordResetOtpAttempts = 0;
      await user.save();

      return res.status(429).json({
        message: "Too many incorrect attempts. Please request a new OTP.",
      });
    }

    // Verify OTP
    const hashedOtp = hashOTP(otp);
    if (hashedOtp !== user.passwordResetOtp) {
      user.passwordResetOtpAttempts += 1;
      await user.save();

      const remainingAttempts = MAX_OTP_ATTEMPTS - user.passwordResetOtpAttempts;
      console.log(
        `⚠️  Incorrect OTP attempt for user: ${email} (${remainingAttempts} attempts remaining)`
      );

      return res.status(400).json({
        message: "Invalid OTP",
        remainingAttempts,
      });
    }

    console.log(`✅ OTP verified for user: ${email}`);
    
    // Generate temporary token for password reset (valid for 5 minutes)
    const tempToken = jwt.sign(
      { userId: user._id, email: user.email, verified: true },
      process.env.JWT_SECRET || "your-secret-key",
      { expiresIn: "5m" }
    );

    return res.status(200).json({
      message: "OTP verified successfully",
      tempToken,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    console.error("❌ Verify OTP error:", error);
    return res.status(500).json({
      message: error.message || "Failed to verify OTP",
    });
  }
};

// Step 3: Reset password with OTP verified
export const resetPasswordWithOtp = async (req, res) => {
  try {
    const { tempToken, password, email } = req.body;

    if (!tempToken || !password || !email) {
      return res.status(400).json({
        message: "Token, email, and password are required",
      });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`,
      });
    }

    // Verify temporary token
    let decoded;
    try {
      decoded = jwt.verify(
        tempToken,
        process.env.JWT_SECRET || "your-secret-key"
      );
    } catch (error) {
      console.log(`⚠️  Invalid or expired temp token`);
      return res.status(401).json({
        message: "Session expired. Please verify OTP again.",
      });
    }

    if (!decoded.verified) {
      return res.status(401).json({
        message: "OTP not verified",
      });
    }

    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.password = password;
    user.passwordResetOtp = null;
    user.passwordResetOtpExpires = null;
    user.passwordResetOtpAttempts = 0;
    await user.save();

    console.log(`✅ Password reset successfully for user: ${user.email}`);
    return res.status(200).json({
      message: "Password reset successfully",
      redirectTo: "/login",
    });
  } catch (error) {
    console.error("❌ Reset password error:", error);
    return res.status(500).json({
      message: error.message || "Failed to reset password",
    });
  }
};

// Fallback: Old token-based function for backward compatibility
export const resetPassword = async (req, res) => {
  try {
    const token = req.body?.token;
    const password = req.body?.password || req.body?.newPassword;

    if (!token || !password) {
      return res.status(400).json({
        message: "Token and password are required",
      });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`,
      });
    }

    let user;
    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || "your-secret-key"
      );
      const userId = decoded?.id || decoded?.userId;

      if (userId) {
        user = await User.findById(userId);
      }
    } catch (jwtError) {
      user = null;
    }

    if (!user) {
      console.log(`⚠️  Invalid or expired reset token attempt`);
      return res.status(401).json({
        message: "Invalid or expired reset token",
      });
    }

    user.password = password;
    user.passwordResetOtp = null;
    user.passwordResetOtpExpires = null;
    user.passwordResetOtpAttempts = 0;
    await user.save();

    console.log(`✅ Password reset successfully for user: ${user.email}`);
    return res.status(200).json({
      message: "Password reset successfully",
      redirectTo: "/login",
    });
  } catch (error) {
    console.error("❌ Reset password error:", error);
    return res.status(500).json({
      message: error.message || "Failed to reset password",
    });
  }
};
