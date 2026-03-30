import mongoose from "mongoose";

const leaderboardSchema = new mongoose.Schema(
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
    badge: {
      type: String,
      enum: ["Bronze", "Silver", "Gold", "Platinum"],
      default: "Bronze",
    },
    rank: {
      type: Number,
      default: 0,
    },
    attempt_date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Compound index for unique entries
leaderboardSchema.index({ quiz_id: 1, user_id: 1 }, { unique: true });

export default mongoose.model("Leaderboard", leaderboardSchema);
