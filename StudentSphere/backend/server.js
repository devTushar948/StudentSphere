import express from "express";
import process from "node:process";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Load environment variables FIRST
dotenv.config();

// Import routes
import registerRoutes from "./routes/registerRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import mentorRoutes from "./routes/mentorRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import questionRoutes from "./routes/questionRoutes.js";
import quizAttemptRoutes from "./routes/quizAttemptRoutes.js";
import leaderboardRoutes from "./routes/leaderboardRoutes.js";
import quizCategoryRoutes from "./routes/quizCategoryRoutes.js";
import ideaRoutes from "./routes/ideaRoutes.js";
import ideaCommentRoutes from "./routes/ideaCommentRoutes.js";
import ideaCategoryRoutes from "./routes/ideaCategoryRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import debugRoutes from "./routes/debugRoutes.js";
import mentorSessionRoutes from "./routes/mentorSessionRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import paymentRoutes from "./routes/payment.js";
import followRoutes from "./routes/followRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";

// Import middleware
import { errorHandler } from "./middleware/errorHandler.js";

import connectDB from "./config/database.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/mentors", mentorRoutes);
app.use("/api/admins", adminRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/quiz-attempts", quizAttemptRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/quiz-categories", quizCategoryRoutes);
app.use("/api/ideas", ideaRoutes);
app.use("/api/idea-comments", ideaCommentRoutes);
app.use("/api/idea-categories", ideaCategoryRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/mentor-sessions", mentorSessionRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/follows", followRoutes);
app.use("/api/messages", messageRoutes);

// Debug routes (for development)
app.use("/api/debug", debugRoutes);

// Legacy registration route (if still needed)
app.use("/api/register", registerRoutes);

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({ message: "Server is running" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Error handling middleware
app.use(errorHandler);

// Connect to MongoDB and start server
connectDB()
  .then(() => {
    app.listen(process.env.PORT || 5000, () => {
      console.log(`Server running on port ${process.env.PORT || 5000}`);
      console.log("Connected to MongoDB");
    });
  })
  .catch((error) => {
    console.error("Failed to connect to MongoDB:", error);
    process.exit(1);
  });
