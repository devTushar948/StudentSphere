import User from "../model/User.js";
import { generateToken } from "../utils/jwtUtils.js";

export const registerMentor = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      phone_no,
      primary_expertise,
      years_of_experience,
      current_organization,
      professional_title,
      experience_description,
      hourly_rate,
      education_institute,
      education_field_of_study,
      education_status,
      specialties,
      mentorship_areas,
      session_pricing,
      bio,
    } = req.body;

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
      professional_title: professional_title || null,
      experience_description: experience_description || "",
      hourly_rate: hourly_rate !== undefined && hourly_rate !== "" ? Number(hourly_rate) : null,
      education_institute: education_institute || null,
      education_field_of_study: education_field_of_study || null,
      education_status: education_status || null,
      specialties: Array.isArray(specialties) ? specialties : typeof specialties === "string" && specialties ? specialties.split(",").map((item) => item.trim()).filter(Boolean) : [],
      mentorship_areas: Array.isArray(mentorship_areas) ? mentorship_areas : typeof mentorship_areas === "string" && mentorship_areas ? mentorship_areas.split(",").map((item) => item.trim()).filter(Boolean) : [],
      session_pricing: session_pricing ? JSON.parse(session_pricing) : undefined,
      bio: bio || "",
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
    const parseArray = (value) => {
      if (value === undefined) return undefined;
      if (Array.isArray(value)) return value.filter(Boolean);
      if (typeof value === "string") {
        if (!value.trim()) return [];
        try {
          const parsed = JSON.parse(value);
          if (Array.isArray(parsed)) return parsed.filter(Boolean);
        } catch (error) {
          return value.split(",").map((item) => item.trim()).filter(Boolean);
        }
      }
      return [];
    };

    const parsePricing = (value) => {
      if (value === undefined) return undefined;
      if (typeof value === "object" && value !== null) return value;
      if (typeof value === "string" && value.trim()) {
        try {
          return JSON.parse(value);
        } catch (error) {
          return undefined;
        }
      }
      return undefined;
    };

    const updateData = {};

    const {
      name,
      phone_no,
      primary_expertise,
      years_of_experience,
      current_organization,
      professional_title,
      experience_description,
      hourly_rate,
      education_institute,
      education_field_of_study,
      education_status,
      specialties,
      mentorship_areas,
      session_pricing,
      bio,
    } = req.body;

    if (name !== undefined) updateData.name = name.trim();
    if (phone_no !== undefined) updateData.phone_no = phone_no.trim();
    if (primary_expertise !== undefined) updateData.primary_expertise = primary_expertise.trim();
    if (years_of_experience !== undefined && years_of_experience !== "") updateData.years_of_experience = Number(years_of_experience);
    if (current_organization !== undefined) updateData.current_organization = current_organization.trim();
    if (professional_title !== undefined) updateData.professional_title = professional_title.trim();
    if (experience_description !== undefined) updateData.experience_description = experience_description.trim();
    if (hourly_rate !== undefined && hourly_rate !== "") updateData.hourly_rate = Number(hourly_rate);
    if (education_institute !== undefined) updateData.education_institute = education_institute.trim();
    if (education_field_of_study !== undefined) updateData.education_field_of_study = education_field_of_study.trim();
    if (education_status !== undefined) updateData.education_status = education_status.trim();
    if (bio !== undefined) updateData.bio = bio.trim();
    if (req.body.status !== undefined) updateData.status = req.body.status;
    if (specialties !== undefined) updateData.specialties = parseArray(specialties);
    if (mentorship_areas !== undefined) updateData.mentorship_areas = parseArray(mentorship_areas);
    const parsedPricing = parsePricing(session_pricing);
    if (parsedPricing) {
      updateData.session_pricing = {
        intro_call_30m: parsedPricing.intro_call_30m !== undefined && parsedPricing.intro_call_30m !== "" ? Number(parsedPricing.intro_call_30m) : null,
        standard_session_1h: parsedPricing.standard_session_1h !== undefined && parsedPricing.standard_session_1h !== "" ? Number(parsedPricing.standard_session_1h) : null,
        monthly_retainer: parsedPricing.monthly_retainer !== undefined && parsedPricing.monthly_retainer !== "" ? Number(parsedPricing.monthly_retainer) : null,
      };
    }

    const mentor = await User.findByIdAndUpdate(
      req.user.id,
      {
        ...updateData,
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
