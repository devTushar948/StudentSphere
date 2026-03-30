import { Router } from "express";
import { authMiddleware, roleBasedAuth } from "../middleware/authMiddleware.js";
import {
  createQuestion,
  getQuestionsByQuiz,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
} from "../controllers/QuestionController.js";

const router = Router();

// Public routes
router.get("/quiz/:quiz_id", getQuestionsByQuiz);

// Admin/Mentor routes (protected)
router.post("/", authMiddleware, roleBasedAuth(["admin"]), createQuestion);
router.get("/:id", getQuestionById);
router.put("/:id", authMiddleware, roleBasedAuth(["admin"]), updateQuestion);
router.delete("/:id", authMiddleware, roleBasedAuth(["admin"]), deleteQuestion);

export default router;
