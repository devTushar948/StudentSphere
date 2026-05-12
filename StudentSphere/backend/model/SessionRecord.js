import mongoose from "mongoose";

const sessionRecordSchema = new mongoose.Schema(
  {
    mentor_session_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MentorSession",
      required: true,
      index: true,
    },
    mentor_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Mentor",
      required: true,
      index: true,
    },
    student_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    session_date: {
      type: Date,
      required: true,
    },
    start_time: {
      type: String,
      required: true,
    },
    end_time: {
      type: String,
      required: true,
    },
    duration_minutes: {
      type: Number,
      default: 60,
    },
    session_goal: {
      type: String,
      required: true,
    },
    topics_description: {
      type: String,
      required: true,
    },
    communication_tool: {
      type: String,
      enum: ["Google Meet", "Zoom", "Microsoft Teams"],
      required: true,
    },
    session_fee: {
      type: Number,
      required: true,
    },
    session_status: {
      type: String,
      enum: ["Scheduled", "In Progress", "Completed", "Cancelled"],
      default: "Scheduled",
    },
    payment_status: {
      type: String,
      enum: ["Pending", "Completed", "Cancelled", "Refunded"],
      default: "Pending",
    },
    notes: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

sessionRecordSchema.index({ mentor_id: 1, session_date: 1 });
sessionRecordSchema.index({ student_id: 1, session_date: 1 });

export default mongoose.model("SessionRecord", sessionRecordSchema);