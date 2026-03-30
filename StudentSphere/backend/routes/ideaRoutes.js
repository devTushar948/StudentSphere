import { Router } from "express";
import { authMiddleware, roleBasedAuth } from "../middleware/authMiddleware.js";
import {
  createIdea,
  getAllIdeas,
  getIdeaById,
  updateIdea,
  deleteIdea,
  likeIdea,
  publishIdea,
} from "../controllers/IdeaController.js";

const router = Router();

// Public routes
router.get("/", getAllIdeas);
router.get("/:id", getIdeaById);

// Student routes (protected)
router.post("/", authMiddleware, roleBasedAuth(["student"]), createIdea);
router.put("/:id", authMiddleware, roleBasedAuth(["student"]), updateIdea);
router.delete("/:id", authMiddleware, roleBasedAuth(["student", "admin"]), deleteIdea);
router.patch("/:id/like", authMiddleware, likeIdea);
router.patch("/:id/publish", authMiddleware, roleBasedAuth(["student", "admin"]), publishIdea);

export default router;
