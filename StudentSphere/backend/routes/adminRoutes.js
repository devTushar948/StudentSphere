import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  registerAdmin,
  loginAdmin,
  getAdminProfile,
  updateAdminProfile,
  getAllAdmins,
  getAdminById,
  deleteAdmin,
} from "../controllers/AdminController.js";

const router = Router();

// Public routes
router.post("/register", registerAdmin);
router.post("/login", loginAdmin);

// Protected routes
router.get("/profile", authMiddleware, getAdminProfile);
router.put("/profile", authMiddleware, updateAdminProfile);

// Admin only routes
router.get("/", getAllAdmins);
router.get("/:id", getAdminById);
router.delete("/:id", deleteAdmin);

export default router;
