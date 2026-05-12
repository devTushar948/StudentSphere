import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  getMentorAvailability,
  getPublicMentorBookedSessions,
  bookMentorSession,
  getSessionDetails,
  getStudentSessions,
  getMentorSessions,
  cancelSession,
  updateSessionStatus,
  getSuccessfulSessionCount,
} from "../controllers/MentorSessionController.js";

const router = Router();

// Public routes
router.get("/availability", getMentorAvailability);
router.get("/mentor/:mentorId/booked", getPublicMentorBookedSessions);

// Protected routes
router.post("/book", authMiddleware, bookMentorSession);
router.get("/details/:sessionId", authMiddleware, getSessionDetails);
router.get("/student-sessions", authMiddleware, getStudentSessions);
router.get("/mentor-sessions", authMiddleware, getMentorSessions);
router.get("/successful-count", authMiddleware, getSuccessfulSessionCount);
router.patch("/:sessionId/cancel", authMiddleware, cancelSession);
router.patch("/:sessionId/status", authMiddleware, updateSessionStatus);

export default router;
