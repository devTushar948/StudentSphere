import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  registerStudent,
  loginStudent,
  getStudentProfile,
  updateStudentProfile,
  getAllStudents,
  getStudentById,
  deleteStudent,
} from "../controllers/StudentController.js";
import { toggleUserStatus } from "../controllers/AdminController.js";
import { uploadProfilePic } from "../config/multer.js";

const router = Router();

// Public routes
router.post("/register", uploadProfilePic.single("profile_pic"), registerStudent);
router.post("/login", loginStudent);

// Protected routes
router.get("/profile", authMiddleware, getStudentProfile);
router.put("/profile", authMiddleware, uploadProfilePic.single("profile_pic"), updateStudentProfile);
router.patch("/toggle-status", authMiddleware, toggleUserStatus);

// Admin routes
router.get("/", getAllStudents);
router.get("/:id", getStudentById);
router.delete("/:id", deleteStudent);

export default router;
