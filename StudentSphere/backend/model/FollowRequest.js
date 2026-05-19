import mongoose from "mongoose";

const followRequestSchema = new mongoose.Schema(
  {
    requester_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    recipient_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "cancelled"],
      default: "pending",
      index: true,
    },
  },
  { timestamps: true },
);

followRequestSchema.index({ requester_id: 1, recipient_id: 1, status: 1 });

export default mongoose.model("FollowRequest", followRequestSchema);