import { Router } from "express";
import { authMiddleware, roleBasedAuth } from "../middleware/authMiddleware.js";
import {
  createQuiz,
  getAllQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  publishQuiz,
} from "../controllers/QuizController.js";

const router = Router();

// Public routes
router.get("/", getAllQuizzes);
router.get("/:id", getQuizById);

// Admin/Mentor routes (protected)
router.post("/", authMiddleware, roleBasedAuth(["admin"]), createQuiz);
router.put("/:id", authMiddleware, roleBasedAuth(["admin"]), updateQuiz);
router.delete("/:id", authMiddleware, roleBasedAuth(["admin"]), deleteQuiz);
router.patch("/:id/publish", authMiddleware, roleBasedAuth(["admin"]), publishQuiz);

export default router;
