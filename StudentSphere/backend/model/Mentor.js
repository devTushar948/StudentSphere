import mongoose from "mongoose";
import bcrypt from "bcrypt";

const mentorSchema = new mongoose.Schema(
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
    primary_expertise: {
      type: String,
      required: true,
      trim: true,
    },
    years_of_experience: {
      type: Number,
      required: true,
      min: 0,
    },
    current_organization: {
      type: String,
      required: true,
      trim: true,
    },
    profit: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive", "Suspended"],
      default: "Active",
    },
    profile_pic: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

// Hash password before saving
mentorSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password method
mentorSchema.methods.comparePassword = async function (inputPassword) {
  return await bcrypt.compare(inputPassword, this.password);
};

export default mongoose.model("Mentor", mentorSchema);
