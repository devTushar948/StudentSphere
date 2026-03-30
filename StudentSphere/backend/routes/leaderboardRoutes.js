import { Router } from "express";
import {
  getLeaderboardByQuiz,
  getGlobalLeaderboard,
  getTopStudents,
} from "../controllers/LeaderboardController.js";

const router = Router();

// Public routes
router.get("/quiz/:quiz_id", getLeaderboardByQuiz);
router.get("/", getGlobalLeaderboard);
router.get("/top/students", getTopStudents);

export default router;
