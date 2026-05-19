import mongoose from "mongoose";

const paymentRecordSchema = new mongoose.Schema(
  {
    session_record_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SessionRecord",
      required: true,
      index: true,
    },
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
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "INR",
    },
    payment_method: {
      type: String,
      default: "Pending",
    },
    payment_status: {
      type: String,
      enum: ["Pending", "Completed", "Failed", "Refunded"],
      default: "Pending",
    },
    transaction_id: {
      type: String,
      default: null,
    },
    gateway_reference: {
      type: String,
      default: null,
    },
    paid_at: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

paymentRecordSchema.index({ student_id: 1, createdAt: -1 });
paymentRecordSchema.index({ mentor_id: 1, createdAt: -1 });

export default mongoose.model("PaymentRecord", paymentRecordSchema);