import { Router } from "express";
import { authMiddleware, roleBasedAuth } from "../middleware/authMiddleware.js";
import {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from "../controllers/IdeaCategoryController.js";

const router = Router();

// Public routes
router.get("/", getAllCategories);
router.get("/:id", getCategoryById);

// Admin routes (protected)
router.post("/", authMiddleware, roleBasedAuth(["admin"]), createCategory);
router.put("/:id", authMiddleware, roleBasedAuth(["admin"]), updateCategory);
router.delete("/:id", authMiddleware, roleBasedAuth(["admin"]), deleteCategory);

export default router;
