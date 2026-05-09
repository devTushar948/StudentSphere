import User from "../model/User.js";
import Quiz from "../model/Quiz.js";
import Idea from "../model/Idea.js";
import { generateToken } from "../utils/jwtUtils.js";

export const registerAdmin = async (req, res, next) => {
  try {
    const { name, email, password, phone_no, location, designation } = req.body;

    const existingAdmin = await User.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const admin = new User({
      name,
      email,
      password,
      phone_no,
      location,
      designation,
      role: "admin",
      profile_pic: req.file?.filename || null,
    });

    await admin.save();

    const token = generateToken(admin._id, "admin");
    res.status(201).json({
      message: "Admin registered successfully",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: "admin",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const loginAdmin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const admin = await User.findOne({ email, role: "admin" });
    if (!admin) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isPasswordValid = await admin.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(admin._id, "admin");
    res.status(200).json({
      message: "Login successful",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: "admin",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminProfile = async (req, res, next) => {
  try {
    const requesterId = req.user?.id || req.user?.userId || req.user?._id;

    if (!requesterId) {
      return res.status(401).json({ message: "Invalid token payload" });
    }

    const admin = await User.findOne({ _id: requesterId, role: "admin" }).select("-password");
    
    if (!admin) {
      return res.status(404).json({ message: "Admin profile not found" });
    }

    res.status(200).json({ admin });
  } catch (error) {
    next(error);
  }
};

export const updateAdminProfile = async (req, res, next) => {
  try {
    console.log("\n🔧 ===== ADMIN PROFILE UPDATE =====");
    console.log("📨 req.body:", req.body);
    console.log("📁 req.file:", req.file ? { filename: req.file.filename, size: req.file.size } : "No file");
    console.log("Content-Type:", req.headers["content-type"]);

    const body = req.body || {};
    const { name, email, phone_no, location, bio, designation, status } = body;
    let social_links = body.social_links;
    const requesterId = req.user?.id || req.user?.userId || req.user?._id;

    if (!requesterId) {
      return res.status(401).json({ message: "Invalid token payload" });
    }

    if (typeof social_links === "string") {
      try {
        social_links = JSON.parse(social_links);
      } catch (e) {
        social_links = undefined;
      }
    }

    const updatePayload = {
      ...(name !== undefined && { name }),
      ...(email !== undefined && { email }),
      ...(phone_no !== undefined && { phone_no }),
      ...(location !== undefined && { location }),
      ...(bio !== undefined && { bio }),
      ...(designation !== undefined && { designation }),
      ...(status !== undefined && { status }),
      ...(social_links !== undefined && { social_links }),
      ...(req.file && { profile_pic: req.file.filename }),
    };

    const admin = await User.findOneAndUpdate(
      { _id: requesterId, role: "admin" },
      updatePayload,
      { new: true, runValidators: true }
    ).select("-password");

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      admin,
    });
  } catch (error) {
    next(error);
  }
};

export const changeAdminPassword = async (req, res, next) => {
  try {
    const requesterId = req.user?.id || req.user?.userId || req.user?._id;
    const { currentPassword, newPassword } = req.body || {};

    if (!requesterId) {
      return res.status(401).json({ message: "Invalid token payload" });
    }

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Current password and new password are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "New password must be at least 8 characters long",
      });
    }

    const admin = await User.findOne({ _id: requesterId, role: "admin" });

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    const isPasswordValid = await admin.comparePassword(currentPassword);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    admin.password = newPassword;
    await admin.save();

    res.status(200).json({
      message: "Password updated successfully",
      redirectTo: "/login",
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const { role, status } = req.query;
    console.log(">>> getAllUsers called with query:", { role, status });

    const conditions = [];

    if (role && role !== "All Roles") {
      conditions.push({ role: role.toLowerCase() });
    }

    if (status && status !== "All Status") {
      const normalizedStatus = status.toLowerCase();

      if (normalizedStatus === "active") {
        conditions.push({
          $or: [
            { status: { $regex: "^active$", $options: "i" } },
            { status: { $exists: false } },
            { status: null },
          ],
        });
      } else if (normalizedStatus === "inactive") {
        conditions.push({
          $or: [
            { status: { $regex: "^inactive$", $options: "i" } },
            { status: { $regex: "^suspended$", $options: "i" } },
          ],
        });
      }
    }

    const filter = conditions.length > 0 ? { $and: conditions } : {};
    console.log(">>> MongoDB filter:", JSON.stringify(filter));

    const users = await User.find(filter).select("-password").sort({ createdAt: -1 });
    console.log(">>> Found users count:", users.length);

    res.status(200).json({
      users,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
};

export const updateUserById = async (req, res, next) => {
  try {
    const existingUser = await User.findById(req.params.id);

    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const { name, email, role, status } = req.body;
    const updateData = {};

    if (name !== undefined) {
      updateData.name = name.trim();
    }

    if (email !== undefined) {
      const nextEmail = email.trim().toLowerCase();
      const duplicateUser = await User.findOne({
        email: nextEmail,
        _id: { $ne: req.params.id },
      });

      if (duplicateUser) {
        return res.status(400).json({ message: "Email already registered" });
      }

      updateData.email = nextEmail;
    }

    if (role !== undefined) {
      updateData.role = role.toLowerCase();
    }

    if (status !== undefined) {
      updateData.status = status;
    }

    if (req.file) {
      updateData.profile_pic = req.file.filename;
    }

    const updatedUser = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).select("-password");

    res.status(200).json({
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUserById = async (req, res, next) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);

    if (!deletedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    next(error);
  }
};

export const getAllAdmins = async (req, res, next) => {
  try {
    const admins = await User.find({ role: "admin" }).select("-password").sort({ createdAt: -1 });

    res.status(200).json({
      admins,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminById = async (req, res, next) => {
  try {
    const admin = await User.findOne({ _id: req.params.id, role: "admin" }).select("-password");
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    res.status(200).json({ admin });
  } catch (error) {
    next(error);
  }
};

export const deleteAdmin = async (req, res, next) => {
  try {
    const admin = await User.findOneAndDelete({ _id: req.params.id, role: "admin" });
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    res.status(200).json({ message: "Admin deleted successfully" });
  } catch (error) {
    next(error);
  }
};

export const getDashboardStats = async (req, res, next) => {
  try {
    console.log('DEBUG getDashboardStats - invoked, mongoose conn:', (await (await import('mongoose')).connection).readyState)
    const totalStudents = await User.countDocuments({ role: "student", status: "Active" });
    const totalMentors = await User.countDocuments({ role: "mentor", status: "Active" });
    // Support multiple possible status fields/values to handle legacy or inconsistent records
    const statusFilter = {
      $or: [
        { status_or_badge: { $regex: "^Active$", $options: "i" } },
        { status: { $regex: "^Active$", $options: "i" } },
        { status_or_badge: { $regex: "^Published$", $options: "i" } },
        { status: { $regex: "^Published$", $options: "i" } },
      ],
    }

    // Use find() then measure length to avoid any unexpected countDocuments behavior
    const matchedQuizzes = await Quiz.find(statusFilter).sort({ createdAt: -1 }).select('quiz_title');
    const activeQuizzes = Array.isArray(matchedQuizzes) ? matchedQuizzes.length : 0;
    const latestActiveQuiz = matchedQuizzes && matchedQuizzes.length > 0 ? matchedQuizzes[0] : null;
    // Debugging: log the filter and sample results to help diagnose zero-count issues
    try {
      const samples = await Quiz.find(statusFilter).sort({ createdAt: -1 }).limit(5).select('quiz_title status status_or_badge createdAt')
      console.log('DEBUG getDashboardStats - statusFilter:', JSON.stringify(statusFilter))
      console.log('DEBUG getDashboardStats - matchedCount:', activeQuizzes)
      console.log('DEBUG getDashboardStats - samples:', samples.map(s => ({ title: s.quiz_title, status: s.status, status_or_badge: s.status_or_badge, createdAt: s.createdAt })))
    } catch (dbgErr) {
      console.error('DEBUG getDashboardStats - failed fetching samples', dbgErr)
    }
    const ideasSubmitted = await Idea.countDocuments({}); 

    // We'll provide some hardcoded trends for visual richness until historical data logic is implemented
    res.status(200).json({
      students: { value: totalStudents, trend: "+5.2%" },
      mentors: { value: totalMentors, trend: "+2.1%" },
      quizzes: { value: activeQuizzes, trend: "+0%", latest: latestActiveQuiz ? { _id: latestActiveQuiz._id, title: latestActiveQuiz.quiz_title } : null },
      ideas: { value: ideasSubmitted, trend: "+12.4%" }
    });
  } catch (error) {
    next(error);
  }
};

export const toggleUserStatus = async (req, res, next) => {
  try {
    const requesterId = req.user?.id || req.user?.userId || req.user?._id;

    if (!requesterId) {
      return res.status(401).json({ message: "Invalid token payload" });
    }

    const user = await User.findById(requesterId).select("status");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const newStatus = user.status === "Active" ? "Inactive" : "Active";

    await User.findByIdAndUpdate(requesterId, { status: newStatus });

    res.status(200).json({
      message: `Status updated to ${newStatus}`,
      status: newStatus,
    });
  } catch (error) {
    next(error);
  }
};
