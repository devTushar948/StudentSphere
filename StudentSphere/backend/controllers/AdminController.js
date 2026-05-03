import Admin from "../model/Admin.js";
import User from "../model/User.js";
import { generateToken } from "../utils/jwtUtils.js";

export const registerAdmin = async (req, res, next) => {
  try {
    const { name, email, password, phone_no, location, designation } = req.body;

    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const admin = new Admin({
      name,
      email,
      password,
      phone_no,
      location,
      designation,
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

    const adminUser = await User.findOne({ email, role: "admin" });
    const admin = adminUser || (await Admin.findOne({ email }));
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

    const adminFromUsers = await User.findOne({ _id: requesterId, role: "admin" }).select("-password");
    const fallbackUser = adminFromUsers ? null : await User.findById(requesterId).select("-password");
    const roleOnlyAdminUser = adminFromUsers || fallbackUser ? null : await User.findOne({ role: "admin" }).sort({ createdAt: -1 }).select("-password");
    const adminFromAdmins = adminFromUsers || fallbackUser ? null : await Admin.findById(requesterId).select("-password");
    const adminFromFallback = fallbackUser && (req.user?.userType === "admin" || fallbackUser.role === "admin") ? fallbackUser : null;
    const admin = adminFromUsers || adminFromFallback || roleOnlyAdminUser || adminFromAdmins;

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
    const { name, email, phone_no, location, bio, designation, social_links } = req.body;
    const requesterId = req.user?.id || req.user?.userId || req.user?._id;

    if (!requesterId) {
      return res.status(401).json({ message: "Invalid token payload" });
    }

    const updatePayload = {
      ...(name !== undefined && { name }),
      ...(email !== undefined && { email }),
      ...(phone_no !== undefined && { phone_no }),
      ...(location !== undefined && { location }),
      ...(bio !== undefined && { bio }),
      ...(designation !== undefined && { designation }),
      ...(social_links !== undefined && { social_links }),
      ...(req.file && { profile_pic: req.file.filename }),
    };

    let admin = await User.findOneAndUpdate(
      { _id: requesterId, role: "admin" },
      updatePayload,
      { new: true, runValidators: true }
    ).select("-password");

    if (!admin && req.user?.userType === "admin") {
      admin = await User.findByIdAndUpdate(
        requesterId,
        updatePayload,
        { new: true, runValidators: true }
      ).select("-password");
    }

    if (!admin && req.user?.userType === "admin") {
      const latestAdminUser = await User.findOne({ role: "admin" }).sort({ createdAt: -1 }).select("_id");
      if (latestAdminUser?._id) {
        admin = await User.findByIdAndUpdate(
          latestAdminUser._id,
          updatePayload,
          { new: true, runValidators: true }
        ).select("-password");
      }
    }

    if (!admin) {
      admin = await Admin.findByIdAndUpdate(
        requesterId,
        updatePayload,
        { new: true, runValidators: true }
      ).select("-password");
    }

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

export const getAllAdmins = async (req, res, next) => {
  try {
    const admins = await Admin.find().select("-password").sort({ createdAt: -1 });

    res.status(200).json({
      admins,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminById = async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.params.id).select("-password");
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
    const admin = await Admin.findByIdAndDelete(req.params.id);
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    res.status(200).json({ message: "Admin deleted successfully" });
  } catch (error) {
    next(error);
  }
};
