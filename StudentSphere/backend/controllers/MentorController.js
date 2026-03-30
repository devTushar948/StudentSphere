import User from "../model/User.js";
import { generateToken } from "../utils/jwtUtils.js";

export const registerMentor = async (req, res, next) => {
  try {
    const { name, email, password, phone_no, primary_expertise, years_of_experience, current_organization } = req.body;

    // Validate required fields
    if (!name || !email || !password || !phone_no || !primary_expertise || !current_organization) {
      return res.status(400).json({ 
        message: "Please provide all required fields: name, email, password, phone_no, primary_expertise, current_organization" 
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const user = new User({
      name,
      email,
      password,
      phone_no,
      role: "mentor",
      primary_expertise,
      years_of_experience: parseInt(years_of_experience) || 0,
      current_organization,
      profile_pic: req.file?.filename || null,
    });

    await user.save();

    const token = generateToken(user._id, "mentor");
    res.status(201).json({
      message: "Mentor registered successfully",
      token,
      mentor: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: "mentor",
      },
    });
  } catch (error) {
    console.error("Mentor registration error:", {
      name: error.name,
      message: error.message,
      code: error.code,
      stack: error.stack,
      fullError: error,
    });
    
    // Handle validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map(e => e.message);
      console.error("Validation errors:", messages);
      return res.status(400).json({ 
        message: "Validation failed", 
        errors: messages 
      });
    }

    // Handle duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      console.error("Duplicate key error on field:", field);
      return res.status(400).json({ 
        message: `${field} already exists` 
      });
    }

    // Handle all other errors
    console.error("Unhandled registration error:", error.message);
    res.status(500).json({ 
      message: "Registration failed. Please try again.",
      error: process.env.NODE_ENV === "development" ? error.message : undefined
    });
  }
};

export const loginMentor = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email, role: "mentor" });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(user._id, "mentor");
    res.status(200).json({
      message: "Login successful",
      token,
      mentor: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: "mentor",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMentorProfile = async (req, res, next) => {
  try {
    const mentor = await User.findById(req.user.id).select("-password");
    if (!mentor) {
      return res.status(404).json({ message: "Mentor not found" });
    }

    res.status(200).json({ mentor });
  } catch (error) {
    next(error);
  }
};

export const updateMentorProfile = async (req, res, next) => {
  try {
    const { name, phone_no, primary_expertise, years_of_experience, current_organization } = req.body;

    const mentor = await User.findByIdAndUpdate(
      req.user.id,
      {
        name,
        phone_no,
        primary_expertise,
        years_of_experience,
        current_organization,
        ...(req.file && { profile_pic: req.file.filename }),
      },
      { new: true, runValidators: true }
    ).select("-password");

    res.status(200).json({
      message: "Profile updated successfully",
      mentor,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllMentors = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, expertise } = req.query;

    const filter = { role: "mentor" };
    if (expertise) {
      filter.primary_expertise = expertise;
    }

    const mentors = await User.find(filter)
      .select("-password")
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);

    res.status(200).json({
      mentors,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMentorById = async (req, res, next) => {
  try {
    const mentor = await User.findById(req.params.id).select("-password");
    if (!mentor) {
      return res.status(404).json({ message: "Mentor not found" });
    }

    res.status(200).json({ mentor });
  } catch (error) {
    next(error);
  }
};

export const deleteMentor = async (req, res, next) => {
  try {
    const mentor = await User.findByIdAndDelete(req.params.id);
    if (!mentor) {
      return res.status(404).json({ message: "Mentor not found" });
    }

    res.status(200).json({ message: "Mentor deleted successfully" });
  } catch (error) {
    next(error);
  }
};
