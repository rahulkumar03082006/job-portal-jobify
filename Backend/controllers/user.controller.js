import { User } from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import getDataUri from "../utils/datauri.js";
import { v2 as cloudinary } from "cloudinary";
import { isDBConnected } from "../config/dbConnection.js";
import { mockStore } from "../config/mockStore.js";
import { getJwtSecret, isCloudinaryConfigured } from "../config/runtimeConfig.js";

const VALID_ROLES = new Set(["student", "recruiter"]);

const uploadFileSafely = async (file) => {
  if (!file) return "";
  const fileUri = getDataUri(file);
  if (isCloudinaryConfigured()) {
    try {
      const cloudinaryResponse = await cloudinary.uploader.upload(fileUri.content, {
        resource_type: "auto",
      });
      return cloudinaryResponse.secure_url;
    } catch (uploadError) {
      console.warn("Cloudinary upload failed, using data URI fallback:", uploadError.message);
      return fileUri?.content || "";
    }
  }
  return fileUri?.content || "";
};

const getCookieOptions = (req) => {
  const isHttps =
    req.secure ||
    req.get("x-forwarded-proto") === "https" ||
    process.env.NODE_ENV === "production";
  return {
    maxAge: 86400000,
    httpOnly: true,
    sameSite: isHttps ? "none" : "lax",
    secure: isHttps,
    partitioned: isHttps,
  };
};

const sanitizeUser = (user) => ({
  _id: user._id,
  email: user.email,
  name: user.name,
  role: user.role,
  phoneNumber: user.phoneNumber,
  skills: user.profile?.skills || [],
  bio: user.profile?.bio || "",
  profile: {
    bio: user.profile?.bio || "",
    skills: user.profile?.skills || [],
    resume: user.profile?.resume || "",
    resumeName: user.profile?.resumeName || "",
    profilePhoto: user.profile?.profilePhoto || "",
  },
});

const normalizeEmail = (value) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

// signup user
export const signup = async (req, resp) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email = normalizeEmail(req.body.email);
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const phoneNumber =
      req.body.phoneNumber !== undefined && req.body.phoneNumber !== null
        ? String(req.body.phoneNumber).trim()
        : "";
    const role = typeof req.body.role === "string" ? req.body.role.trim().toLowerCase() : "";
    const file = req.file;

    if (!name || !email || !password || !phoneNumber || !role) {
      return resp.status(400).json({
        message: "All fields are required (name, email, phone, password, role)",
        success: false,
      });
    }

    if (!VALID_ROLES.has(role)) {
      return resp.status(400).json({
        message: "Please select a valid role (student or recruiter)",
        success: false,
      });
    }

    if (password.length < 6) {
      return resp.status(400).json({
        message: "Password must be at least 6 characters long",
        success: false,
      });
    }

    if (!isDBConnected()) {
      const existingMockUser = mockStore.users.find((u) => u.email === email);
      if (existingMockUser) {
        return resp.status(400).json({
          message: "User already exists with this email",
          success: false,
        });
      }
      const photoUrl = await uploadFileSafely(file);
      const hashPassword = await bcrypt.hash(password, 10);
      const user = {
        _id: mockStore.newId(),
        name,
        email,
        password: hashPassword,
        phoneNumber,
        role,
        profile: {
          bio: "",
          skills: [],
          resume: "",
          resumeName: "",
          profilePhoto: photoUrl,
        },
        createdAt: mockStore.nowIso(),
        updatedAt: mockStore.nowIso(),
      };
      mockStore.users.push(user);
      return resp.status(201).json({
        message: "Account created successfully",
        success: true,
        user: sanitizeUser(user),
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return resp.status(400).json({
        message: "User already exists with this email",
        success: false,
      });
    }

    const photoUrl = await uploadFileSafely(file);
    const hashPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashPassword,
      phoneNumber,
      role,
      profile: {
        profilePhoto: photoUrl,
      },
    });
    await user.save();
    return resp.status(201).json({
      message: "Account created successfully",
      success: true,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.log("error in signup", error);
    return resp.status(500).json({
      message: error?.code === 11000 ? "User already exists with this email" : "Error creating account",
      success: false,
    });
  }
};

// login user
export const login = async (req, resp) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const role = typeof req.body.role === "string" ? req.body.role.trim().toLowerCase() : "";

    if (!email || !password || !role) {
      return resp.status(400).json({
        message: "Email, password, and role are required",
        success: false,
      });
    }

    if (!VALID_ROLES.has(role)) {
      return resp.status(400).json({
        message: "Please select a valid role (student or recruiter)",
        success: false,
      });
    }

    const user = isDBConnected()
      ? await User.findOne({ email })
      : mockStore.users.find((u) => u.email === email);

    if (!user) {
      return resp.status(400).json({
        message: "No account found with this email",
        success: false,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return resp.status(400).json({
        message: "Incorrect email or password",
        success: false,
      });
    }

    if (role !== user.role) {
      return resp.status(400).json({
        message: `Account doesn't exist with ${role} role`,
        success: false,
      });
    }

    const token = jwt.sign({ userId: user._id }, getJwtSecret(), { expiresIn: "1d" });
    const safeUser = sanitizeUser(user);

    return resp
      .status(200)
      .cookie("token", token, getCookieOptions(req))
      .json({
        message: `Welcome back, ${safeUser.name}`,
        success: true,
        user: safeUser,
        token,
      });
  } catch (error) {
    console.log("error in login", error);
    return resp.status(500).json({
      message: "Error logging in",
      success: false,
    });
  }
};

// logout
export const logout = async (req, resp) => {
  try {
    const cookieOpts = getCookieOptions(req);
    resp.clearCookie("token", {
      httpOnly: cookieOpts.httpOnly,
      sameSite: cookieOpts.sameSite,
      secure: cookieOpts.secure,
      partitioned: cookieOpts.partitioned,
    });
    return resp.status(200).json({
      message: "Logged out successfully",
      success: true,
    });
  } catch (error) {
    console.log("error in logout", error);
    return resp.status(500).json({
      message: "Error logging out",
      success: false,
    });
  }
};

// update Profile
export const updateProfile = async (req, resp) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email = normalizeEmail(req.body.email);
    const phoneNumber =
      req.body.phoneNumber !== undefined && req.body.phoneNumber !== null
        ? String(req.body.phoneNumber).trim()
        : "";
    const bio = typeof req.body.bio === "string" ? req.body.bio.trim() : undefined;
    const skills = req.body.skills;
    const file = req.file;
    const resumeUrl = await uploadFileSafely(file);

    let skillsArray = null;
    if (skills !== undefined && skills !== null) {
      skillsArray = String(skills)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }

    const userId = req.id;

    if (!isDBConnected()) {
      const user = mockStore.users.find((u) => String(u._id) === String(userId));
      if (!user) {
        return resp.status(404).json({
          message: "User not found",
          success: false,
        });
      }
      if (name) user.name = name;
      if (email) user.email = email;
      if (phoneNumber) user.phoneNumber = phoneNumber;
      if (bio !== undefined) user.profile.bio = bio;
      if (skillsArray !== null) user.profile.skills = skillsArray;
      if (resumeUrl && file) {
        user.profile.resume = resumeUrl;
        user.profile.resumeName = file.originalname;
      }
      user.updatedAt = mockStore.nowIso();
      return resp.status(200).json({
        message: "Profile updated successfully",
        success: true,
        user: sanitizeUser(user),
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return resp.status(404).json({
        message: "User not found",
        success: false,
      });
    }
    if (!user.profile) {
      user.profile = { bio: "", skills: [], resume: "", resumeName: "", profilePhoto: "" };
    }
    if (name) user.name = name;
    if (email) user.email = email;
    if (phoneNumber) user.phoneNumber = phoneNumber;
    if (bio !== undefined) user.profile.bio = bio;
    if (skillsArray !== null) user.profile.skills = skillsArray;
    if (resumeUrl && file) {
      user.profile.resume = resumeUrl;
      user.profile.resumeName = file.originalname;
    }
    await user.save();
    return resp.status(200).json({
      message: "Profile updated successfully",
      success: true,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.log("error in updating", error);
    return resp.status(500).json({
      message: "Error updating profile",
      success: false,
    });
  }
};