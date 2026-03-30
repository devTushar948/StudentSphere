import mongoose from "mongoose";

const quizAttemptSchema = new mongoose.Schema(
  {
    quiz_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Quiz",
      required: true,
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    answers: {
      type: Map,
      of: String,
      default: new Map(),
    },
    time_taken: {
      type: Number,
      default: 0,
    },
    is_passed: {
      type: Boolean,
      default: false,
    },
    attempt_number: {
      type: Number,
      default: 1,
    },
  },
  { timestamps: true }
);

// Compound index for unique quiz attempts
quizAttemptSchema.index({ quiz_id: 1, user_id: 1, attempt_number: 1 }, { unique: true });

export default mongoose.model("QuizAttempt", quizAttemptSchema);
