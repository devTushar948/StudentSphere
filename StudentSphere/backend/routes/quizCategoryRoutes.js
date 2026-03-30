import { Router } from "express";
import { authMiddleware, roleBasedAuth } from "../middleware/authMiddleware.js";
import {
  createQuizCategory,
  getAllQuizCategories,
  getQuizCategoryById,
  updateQuizCategory,
  deleteQuizCategory,
} from "../controllers/QuizCategoryController.js";

const router = Router();

// Public routes
router.get("/", getAllQuizCategories);
router.get("/:id", getQuizCategoryById);

// Admin routes (protected)
router.post("/", authMiddleware, roleBasedAuth(["admin"]), createQuizCategory);
router.put("/:id", authMiddleware, roleBasedAuth(["admin"]), updateQuizCategory);
router.delete("/:id", authMiddleware, roleBasedAuth(["admin"]), deleteQuizCategory);

export default router;
