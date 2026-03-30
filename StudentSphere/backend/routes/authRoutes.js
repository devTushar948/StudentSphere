import { Router } from "express";
import { resetPassword } from "../controllers/AuthController.js";

const router = Router();

// Password reset endpoint (public - reset token is in the JWT)
router.post("/reset-password", resetPassword);

export default router;
