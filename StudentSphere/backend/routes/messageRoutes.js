import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  getConversations,
  getMessagesForConversation,
  sendMessage,
} from "../controllers/messageController.js";

const router = Router();

router.get("/conversations", authMiddleware, getConversations);
router.get("/conversations/:conversationId/messages", authMiddleware, getMessagesForConversation);
router.post("/send", authMiddleware, sendMessage);

export default router;