import mongoose from "mongoose";

const quizCategorySchema = new mongoose.Schema(
  {
    category_name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    icon: {
      type: String,
      trim: true,
      default: "◌",
    },
    tone: {
      type: String,
      trim: true,
      default: "cat-blue",
    },
    quizzes_label: {
      type: String,
      trim: true,
      default: "0 QUIZZES",
    },
    display_order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model("QuizCategory", quizCategorySchema);
