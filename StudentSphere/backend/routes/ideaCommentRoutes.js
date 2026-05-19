import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { createIdeaComment, getIdeaComments } from "../controllers/IdeaController.js";

const router = Router();

router.get("/idea/:id", getIdeaComments);
router.post("/idea/:id", authMiddleware, createIdeaComment);

export default router;