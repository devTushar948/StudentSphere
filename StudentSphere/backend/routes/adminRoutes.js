import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { uploadProfilePic } from "../config/multer.js";
import {
  registerAdmin,
  loginAdmin,
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
  getAllAdmins,
  getAdminById,
  deleteAdmin,
  getDashboardStats,
  getAllUsers,
  getUserById,
  updateUserById,
  deleteUserById,
  toggleUserStatus,
} from "../controllers/AdminController.js";

const router = Router();

// Public routes
router.post("/register", registerAdmin);
router.post("/login", loginAdmin);

// Protected routes
router.get("/dashboard-stats", authMiddleware, getDashboardStats);
router.get("/profile", authMiddleware, getAdminProfile);
router.put("/profile", authMiddleware, uploadProfilePic.single("profile_pic"), updateAdminProfile);
router.post("/change-password", authMiddleware, changeAdminPassword);
router.patch("/toggle-status", authMiddleware, toggleUserStatus);

// Admin only routes
router.get("/", getAllAdmins);
router.get("/users", authMiddleware, getAllUsers);
router.get("/users/:id", authMiddleware, getUserById);
router.put("/users/:id", authMiddleware, uploadProfilePic.single("profile_pic"), updateUserById);
router.delete("/users/:id", authMiddleware, deleteUserById);
router.get("/id/:id", getAdminById);
router.delete("/id/:id", deleteAdmin);

export default router;
