import mongoose from "mongoose";
import dotenv from "dotenv";
import Quiz from "./model/Quiz.js";
import QuizCategory from "./model/QuizCategory.js";

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/studentsphere");
    console.log("MongoDB Connected for testing");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
};

const testQuizCreation = async () => {
  try {
    // First, get or create a category
    let category = await QuizCategory.findOne({ category_name: "Programming" });
    
    if (!category) {
      console.log("Creating test category...");
      category = new QuizCategory({
        category_name: "Programming",
        slug: "programming",
        description: "Test Programming Category",
      });
      await category.save();
      console.log("Category created:", category._id);
    } else {
      console.log("Found existing category:", category._id);
    }

    // Try to create a quiz
    const testQuiz = new Quiz({
      quiz_title: "Test Quiz " + new Date().getTime(),
      category: category._id,
      time_limit: 30,
      difficulty_level: "Medium",
      description: "This is a test quiz",
      passing_score: 60,
      status_or_badge: "Draft",
    });

    console.log("\nAttempting to save quiz:", JSON.stringify(testQuiz, null, 2));
    await testQuiz.save();
    console.log("\n✓ Quiz saved successfully!");
    console.log("Quiz ID:", testQuiz._id);

    // Verify the quiz was actually saved
    const savedQuiz = await Quiz.findById(testQuiz._id);
    console.log("\n✓ Quiz verified in database:", JSON.stringify(savedQuiz, null, 2));

    // List all quizzes
    const allQuizzes = await Quiz.find().populate("category", "category_name");
    console.log("\n✓ All quizzes in database:", allQuizzes.length);
    allQuizzes.forEach((q) => {
      console.log(`  - ${q.quiz_title} (${q._id})`);
    });

  } catch (error) {
    console.error("Error during test:", error);
  } finally {
    await mongoose.connection.close();
    console.log("\nConnection closed");
    process.exit(0);
  }
};

connectDB().then(testQuizCreation);
