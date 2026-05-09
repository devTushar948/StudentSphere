import mongoose from "mongoose";

const ideaCommentSchema = new mongoose.Schema(
  {
    idea_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Idea",
      required: true,
    },
    author_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("IdeaComment", ideaCommentSchema);