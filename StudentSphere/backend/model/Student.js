import mongoose from "mongoose";
import bcrypt from "bcrypt";

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [3, "Name must be at least 3 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      match: [/.+\@.+\..+/, "Please provide a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false, // Don't return password by default
    },
    phone_no: {
      type: String,
      required: [true, "Phone number is required"],
      match: [/^\+?[0-9]{10,15}$/, "Please provide a valid phone number"],
    },
    location: {
      type: String,
      default: null,
      trim: true,
    },
    college: {
      type: String,
      required: [true, "College name is required"],
      trim: true,
    },
    year_of_study: {
      type: Number,
      required: [true, "Year of study is required"],
      enum: [1, 2, 3, 4],
    },
    field_of_study: {
      type: String,
      default: null,
      trim: true,
    },
    profile_pic: {
      type: String,
      default: null,
    },
    bio: {
      type: String,
      maxlength: [500, "Bio cannot exceed 500 characters"],
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive", "Suspended"],
      default: "Active",
    },
    total_points: {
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
  { timestamps: true, collection: "students" } // Ensures collection is named "students"
);

// Hash password before saving
studentSchema.pre("save", async function () {
  console.log("🔐 Hashing password for student:", this.name);
  
  if (!this.isModified("password")) {
    console.log("⏭️  Password not modified, skipping hash");
    return;
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    console.log("✅ Password hashed successfully");
  } catch (error) {
    console.error("❌ Password hashing error:", error);
    throw error;
  }
});

// Compare password method
studentSchema.methods.comparePassword = async function (inputPassword) {
  return await bcrypt.compare(inputPassword, this.password);
};

// Virtual for user type (for consistency)
studentSchema.virtual("userType").get(function () {
  return "student";
});

export default mongoose.model("Student", studentSchema);
