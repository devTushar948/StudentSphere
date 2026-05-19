import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  getFollowStatus,
  getMutualConnections,
  respondFollowRequest,
  sendFollowRequest,
} from "../controllers/followController.js";

const router = Router();

router.post("/request", authMiddleware, sendFollowRequest);
router.post("/respond", authMiddleware, respondFollowRequest);
router.get("/status/:targetUserId", authMiddleware, getFollowStatus);
router.get("/mutual-connections", authMiddleware, getMutualConnections);

export default router;