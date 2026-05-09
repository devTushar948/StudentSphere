import User from "../model/User.js";
import { generateToken } from "../utils/jwtUtils.js";

// ============================================
// REGISTER STUDENT
// ============================================
export const registerStudent = async (req,res, next) => {
  try {
    console.log("\n🎯 ===== STUDENT REGISTRATION API HIT =====");
    console.log("📨 REQUEST BODY:", JSON.stringify(req.body, null, 2));
    console.log("📁 UPLOADED FILE:", req.file ? {filename: req.file.filename, size: req.file.size} : "No file uploaded");

    const { name, email, password, phone_no, location, college, year_of_study, field_of_study, bio } = req.body;

    // Validate required fields
    if (!name || !email || !password || !phone_no || !college || !year_of_study) {
      console.log("❌ VALIDATION ERROR: Missing required fields");
      return res.status(400).json({
        message: "Please provide all required fields: name, email, password, phone_no, college, year_of_study"
      });
    }

    // Check for duplicate email
    const existingStudent = await User.findOne({ email });
    if (existingStudent) {
      console.log(`❌ EMAIL ALREADY EXISTS: ${email}`);
      return res.status(400).json({message: "Email already registered"});
    }

    const student = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      phone_no: phone_no.trim(),
      location: location ? location.trim() : null,
      college: college.trim(),
      year_of_study: parseInt(year_of_study),
      field_of_study: field_of_study ? field_of_study.trim() : null,
      bio: bio ? bio.trim() : "",
      role: "student",
      profile_pic: req.file ? req.file.filename : null,
      status: "Active",
      total_points: 0,
    });

    await student.save();
    console.log("✅ STUDENT SAVED:", student._id);

    const token = generateToken(student._id, "student");

    res.status(201).json({
      message: "Student registered successfully",
      token,
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        college: student.college,
        year_of_study: student.year_of_study,
        role: "student"
      },
    });
  } catch (error) {
    console.error("Registration error:", {
      name: error.name,
      message: error.message,
      code: error.code,
      stack: error.stack,
      fullError: error,
    });

    if (error.name === "ValidationError") {
      const msgs = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({message: "Validation failed", errors: msgs});
    }
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(400).json({message: `${field} already exists`});
    }
    res.status(500).json({
      message: "Registration failed",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

export const loginStudent = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({message: "Email and password required"});

    const student = await User.findOne({ email, role: "student" }).select("+password");
    if (!student) return res.status(401).json({message: "Invalid credentials"});

    const isValid = await student.comparePassword(password);
    if (!isValid) return res.status(401).json({message: "Invalid credentials"});

    const token = generateToken(student._id, "student");
    res.status(200).json({
      message: "Login successful",
      token,
      student: {id: student._id, name: student.name, email: student.email}
    });
  } catch (error) {
    next(error);
  }
};

export const getStudentProfile = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.user.id, role: "student" });
    if (!student) return res.status(404).json({message: "Student not found"});
    res.status(200).json({student});
  } catch (error) {
    next(error);
  }
};

export const updateStudentProfile = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.user.id, role: "student" });
    if (!student) return res.status(404).json({message: "Student not found"});

    const updateData = {};
    if (req.body.name) updateData.name = req.body.name.trim();
    if (req.body.email) {
      const nextEmail = req.body.email.trim().toLowerCase();
      const duplicateStudent = await User.findOne({ email: nextEmail, _id: { $ne: req.user.id } });
      if (duplicateStudent) {
        return res.status(400).json({message: "Email already registered"});
      }
      updateData.email = nextEmail;
    }
    if (req.body.phone_no) updateData.phone_no = req.body.phone_no.trim();
    if (req.body.location !== undefined) updateData.location = req.body.location ? req.body.location.trim() : null;
    if (req.body.college) updateData.college = req.body.college.trim();
    if (req.body.year_of_study !== undefined && req.body.year_of_study !== "") updateData.year_of_study = parseInt(req.body.year_of_study, 10);
    if (req.body.field_of_study !== undefined) updateData.field_of_study = req.body.field_of_study ? req.body.field_of_study.trim() : null;
    if (req.body.bio !== undefined) updateData.bio = req.body.bio ? req.body.bio.trim() : "";
    if (req.body.status !== undefined) updateData.status = req.body.status;
    if (req.file) updateData.profile_pic = req.file.filename;

    const updatedStudent = await User.findOneAndUpdate({ _id: req.user.id, role: "student" }, updateData, {new: true, runValidators: true});
    res.status(200).json({message: "Profile updated", student: updatedStudent});
  } catch (error) {
    next(error);
  }
};

export const getAllStudents = async (req, res, next) => {
  try {
    const students = await User.find({ role: "student" }).select("-password");
    res.status(200).json({students});
  } catch (error) {
    next(error);
  }
};

export const getStudentById = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: "student" }).select("-password");
    if (!student) return res.status(404).json({message: "Student not found"});
    res.status(200).json({student});
  } catch (error) {
    next(error);
  }
};

export const deleteStudent = async (req, res, next) => {
  try {
    const student = await User.findOneAndDelete({ _id: req.params.id, role: "student" });
    if (!student) return res.status(404).json({message: "Student not found"});
    res.status(200).json({message: "Student deleted"});
  } catch (error) {
    next(error);
  }
};
