import mongoose from "mongoose";

const quizSchema = new mongoose.Schema(
  {
    quiz_title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "QuizCategory",
      required: true,
    },
    time_limit: {
      type: Number,
      required: true,
      min: 1,
    },
    difficulty_level: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
    status_or_badge: {
      type: String,
      enum: ["Active", "Archived", "Draft"],
      default: "Draft",
    },
    total_questions: {
      type: Number,
      default: 0,
    },
    passing_score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    total_attempts: {
      type: Number,
      default: 0,
      min: 0,
    },
    visibility: {
      type: String,
      enum: ["Public", "Private"],
      default: "Public",
    },
    randomize: {
      type: Boolean,
      default: false,
    },
    showAnswers: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Quiz", quizSchema);
