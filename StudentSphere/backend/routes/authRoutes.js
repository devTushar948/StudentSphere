import { Router } from "express";
import { 
  requestPasswordResetOtp, 
  verifyPasswordResetOtp,
  resetPasswordWithOtp,
  resetPassword 
} from "../controllers/AuthController.js";

const router = Router();

// Password reset with OTP (new flow)
router.post("/forgot-password", requestPasswordResetOtp);
router.post("/verify-otp", verifyPasswordResetOtp);
router.post("/reset-password", resetPasswordWithOtp);

// Backward compatibility
router.post("/reset-password-token", resetPassword);

export default router;
