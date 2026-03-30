import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  attemptQuiz,
  getQuizAttempts,
  getQuizAttemptById,
  getUserQuizAttempts,
} from "../controllers/QuizAttemptController.js";

const router = Router();

// Student routes (protected)
router.post("/attempt", authMiddleware, attemptQuiz);
router.get("/my-attempts", authMiddleware, getUserQuizAttempts);

// Admin routes
router.get("/", getQuizAttempts);
router.get("/:id", getQuizAttemptById);

export default router;
