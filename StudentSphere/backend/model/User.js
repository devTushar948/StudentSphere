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
    phone_no: {
      type: String,
      required: true,
      match: /^\+?[0-9]{10,15}$/,
    },
    role: {
      type: String,
      enum: ["student", "mentor"],
      required: true,
    },
    profile_pic: {
      type: String,
      default: null,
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
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model("User", userSchema);
