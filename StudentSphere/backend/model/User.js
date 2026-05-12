import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      match: /.+\@.+\..+/,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
    },
    // OTP for password reset
    passwordResetOtp: {
      type: String,
      default: null,
      select: false,
    },
    passwordResetOtpExpires: {
      type: Date,
      default: null,
      select: false,
    },
    passwordResetOtpAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
    phone_no: {
      type: String,
      required: true,
      match: /^\+?[0-9]{10,15}$/,
    },
    role: {
      type: String,
      enum: ["student", "mentor", "admin"],
      required: true,
    },
    profile_pic: {
      type: String,
      default: null,
    },
    location: {
      type: String,
      default: "",
      trim: true,
    },
    designation: {
      type: String,
      default: "",
      trim: true,
    },
    social_links: {
      linkedin: { type: String, default: "" },
      twitter: { type: String, default: "" },
      website: { type: String, default: "" },
    },
    status: {
      type: String,
      enum: ["Active", "Inactive", "Suspended"],
      default: "Active",
    },
    // Student-specific fields
    college: {
      type: String,
      default: null,
    },
    year_of_study: {
      type: Number,
      enum: [1, 2, 3, 4],
      default: null,
    },
    field_of_study: {
      type: String,
      default: null,
    },
    bio: {
      type: String,
      maxlength: 500,
      default: "",
    },
    total_points: {
      type: Number,
      default: 0,
    },
    // Mentor-specific fields
    primary_expertise: {
      type: String,
      default: null,
    },
    years_of_experience: {
      type: Number,
      default: null,
    },
    current_organization: {
      type: String,
      default: null,
    },
    professional_title: {
      type: String,
      default: null,
    },
    experience_description: {
      type: String,
      default: "",
    },
    hourly_rate: {
      type: Number,
      default: null,
    },
    education_institute: {
      type: String,
      default: null,
    },
    education_field_of_study: {
      type: String,
      default: null,
    },
    education_status: {
      type: String,
      default: null,
    },
    specialties: {
      type: [String],
      default: [],
    },
    mentorship_areas: {
      type: [String],
      default: [],
    },
    session_pricing: {
      intro_call_30m: { type: Number, default: null },
      standard_session_1h: { type: Number, default: null },
      monthly_retainer: { type: Number, default: null },
    },
    followers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    following: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    bio: {
      type: String,
      maxlength: 500,
      default: "",
    },
    profit: {
      type: Number,
      default: 0,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (error) {
    throw error;
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model("User", userSchema);
