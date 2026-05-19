import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { getMyNotifications, markNotificationRead } from "../controllers/NotificationController.js";

const router = Router();

router.get("/me", authMiddleware, getMyNotifications);
router.patch("/:notificationId/read", authMiddleware, markNotificationRead);

export default router;