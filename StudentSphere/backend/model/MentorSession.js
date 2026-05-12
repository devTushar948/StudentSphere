import mongoose from "mongoose";

const mentorSessionSchema = new mongoose.Schema(
  {
    mentor_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Mentor",
      required: true,
    },
    student_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Register",
      required: true,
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
      required: true,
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
    attachment_url: {
      type: String,
      default: null,
    },
    session_fee: {
      type: Number,
      required: true,
    },
    payment_status: {
      type: String,
      enum: ["Pending", "Completed", "Cancelled", "Refunded"],
      default: "Pending",
    },
    session_status: {
      type: String,
      enum: ["Scheduled", "In Progress", "Completed", "Cancelled"],
      default: "Scheduled",
    },
    meeting_link: {
      type: String,
      default: null,
    },
    notes: {
      type: String,
      default: null,
    },
    feedback_rating: {
      type: Number,
      min: 0,
      max: 5,
      default: null,
    },
    feedback_comment: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

// Index for faster queries
mentorSessionSchema.index({ mentor_id: 1, session_date: 1 });
mentorSessionSchema.index({ student_id: 1, session_date: 1 });

export default mongoose.model("MentorSession", mentorSessionSchema);
