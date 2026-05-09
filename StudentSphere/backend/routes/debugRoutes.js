import express from "express";
import Quiz from "../model/Quiz.js";
import Question from "../model/Question.js";
import QuizCategory from "../model/QuizCategory.js";

const router = express.Router();

// Diagnostic endpoint - get all quiz info
router.get("/quiz-stats", async (req, res) => {
  try {
    const totalQuizzes = await Quiz.countDocuments();
    const totalQuestions = await Question.countDocuments();
    const totalCategories = await QuizCategory.countDocuments();

    const quizzesPerCategory = await Quiz.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "quizcategories",
          localField: "_id",
          foreignField: "_id",
          as: "category",
        },
      },
    ]);

    const recentQuizzes = await Quiz.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("category", "category_name");

    res.json({
      stats: {
        totalQuizzes,
        totalQuestions,
        totalCategories,
        quizzesPerCategory,
      },
      recentQuizzes,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Test quiz creation with detailed logging
router.post("/test-create-quiz", async (req, res) => {
  try {
    console.log("\n=== TEST QUIZ CREATION ===");
    console.log("Request body:", JSON.stringify(req.body, null, 2));

    const { quiz_title, category, time_limit, difficulty_level, description, passing_score } = req.body;

    // Validate inputs
    if (!quiz_title) throw new Error("quiz_title is required");
    if (!category) throw new Error("category is required");
    if (time_limit === undefined) throw new Error("time_limit is required");
    if (!difficulty_level) throw new Error("difficulty_level is required");
    if (passing_score === undefined) throw new Error("passing_score is required");

    // Verify category exists
    const categoryDoc = await QuizCategory.findById(category);
    if (!categoryDoc) {
      throw new Error(`Category with ID ${category} not found`);
    }

    const quiz = new Quiz({
      quiz_title,
      category,
      time_limit,
      difficulty_level,
      description,
      passing_score,
    });

    console.log("Quiz before save:", JSON.stringify(quiz, null, 2));
    await quiz.save();
    console.log("✅ Quiz saved successfully!");

    // Verify it was actually saved
    const savedQuiz = await Quiz.findById(quiz._id).populate("category", "category_name");
    console.log("Verification - Quiz from DB:", JSON.stringify(savedQuiz, null, 2));

    res.json({
      success: true,
      message: "Quiz created successfully",
      quiz: savedQuiz,
    });
  } catch (error) {
    console.error("❌ Error:", error.message);
    res.status(400).json({
      success: false,
      error: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
  }
});

export default router;
