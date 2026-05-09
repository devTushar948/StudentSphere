import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  registerMentor,
  loginMentor,
  getMentorProfile,
  updateMentorProfile,
  getAllMentors,
  getMentorById,
  deleteMentor,
} from "../controllers/MentorController.js";
import { toggleUserStatus } from "../controllers/AdminController.js";
import { uploadProfilePic } from "../config/multer.js";

const router = Router();

// Public routes
router.post("/register", uploadProfilePic.single("profile_pic"), registerMentor);
router.post("/login", loginMentor);

// Protected routes
router.get("/profile", authMiddleware, getMentorProfile);
router.put("/profile", authMiddleware, uploadProfilePic.single("profile_pic"), updateMentorProfile);
router.patch("/toggle-status", authMiddleware, toggleUserStatus);

// Admin routes
router.get("/", getAllMentors);
router.get("/:id", getMentorById);
router.delete("/:id", deleteMentor);

export default router;
