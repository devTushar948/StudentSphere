import mongoose from "mongoose";

const ideaCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    icon: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("IdeaCategory", ideaCategorySchema);
