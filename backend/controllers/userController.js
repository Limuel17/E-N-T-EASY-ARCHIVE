
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { randomBytes } from "node:crypto";

import User from "../models/User.js";

// ============================================================
// HELPERS
// ============================================================

const isAdminUser = (req) =>
  String(req.user?.role || "").toLowerCase() === "admin";

const isEmployeeUser = (req) =>
  String(req.user?.role || "").toLowerCase() === "employee";

const isValidObjectId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

// ============================================================
// DEFAULT PERMISSIONS
// ============================================================

const DEFAULT_PERMISSIONS = {
  factoryCard: {
    view: true,
    add: false,
    edit: false,
    delete: false,
  },
  customer: {
    view: true,
    add: false,
    edit: false,
    delete: false,
  },
  product: {
    view: true,
    add: false,
    edit: false,
    delete: false,
  },
  machineOperationLog: {
    view: true,
    add: false,
    edit: false,
    delete: false,
  },
  ticket: {
    view: true,
    add: false,
    edit: false,
    delete: false,
  },
  milledRunSheet: {
    view: true,
    add: false,
    edit: false,
    delete: false,
  },
};

// ============================================================
// NORMALIZE PERMISSIONS
// ============================================================

const normalizePermissions = (permissions = {}) => {
  const source =
    permissions &&
    typeof permissions === "object" &&
    !Array.isArray(permissions)
      ? permissions
      : {};

  const normalizeModule = (moduleKey) => {
    const modulePermissions = source[moduleKey];

    const validPermissions =
      modulePermissions &&
      typeof modulePermissions === "object" &&
      !Array.isArray(modulePermissions)
        ? modulePermissions
        : {};

    return {
      ...DEFAULT_PERMISSIONS[moduleKey],
      ...Object.fromEntries(
        Object.entries(validPermissions).filter(
          ([key, value]) =>
            ["view", "add", "edit", "delete"].includes(key) &&
            typeof value === "boolean"
        )
      ),
    };
  };

  return {
    factoryCard: normalizeModule("factoryCard"),
    customer: normalizeModule("customer"),
    product: normalizeModule("product"),
    machineOperationLog: normalizeModule("machineOperationLog"),
    ticket: normalizeModule("ticket"),
    milledRunSheet: normalizeModule("milledRunSheet"),
  };
};

// ============================================================
// GET ALL USERS
// GET /api/users
// ============================================================

export const getUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("GET USERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Server error while fetching users.",
    });
  }
};

// ============================================================
// GET SINGLE USER
// GET /api/users/:id
// ============================================================

export const getUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const user = await User.findById(id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("GET USER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Server error while fetching user.",
    });
  }
};

// ============================================================
// UPDATE USER
// PUT /api/users/:id
// ============================================================

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    // VALIDATE USER ID

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    // FIND TARGET USER

    const targetUser = await User.findById(id);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // REQUESTER INFORMATION

    const requesterId = String(req.user?._id || "");
    const targetUserId = String(targetUser._id);

    const requesterIsAdmin = isAdminUser(req);
    const requesterIsEmployee = isEmployeeUser(req);

    // AUTHORIZATION

    if (!requesterIsAdmin && requesterId !== targetUserId) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this user.",
      });
    }

    const {
      name,
      email,
      address,
      position,
      role,
      permissions,
    } = req.body;

    // VALIDATE NAME

    if (name !== undefined && !String(name).trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required.",
      });
    }

    // VALIDATE EMAIL

    if (email !== undefined && !String(email).trim()) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    // EMAIL DUPLICATE CHECK

    if (email !== undefined) {
      const normalizedEmail = String(email).trim().toLowerCase();

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: targetUser._id },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Email address is already in use.",
        });
      }

      targetUser.email = normalizedEmail;
    }

    // NAME

    if (name !== undefined) {
      targetUser.name = String(name).trim();
    }

    // ADDRESS

    if (address !== undefined) {
      targetUser.address = String(address).trim();
    }

    // EMPLOYEE RESTRICTIONS

    if (requesterIsEmployee) {
      if (position !== undefined) {
        return res.status(403).json({
          success: false,
          message:
            "Employees cannot change their position. Please contact an administrator.",
        });
      }

      if (role !== undefined) {
        return res.status(403).json({
          success: false,
          message:
            "Employees cannot change their role. Please contact an administrator.",
        });
      }

      if (permissions !== undefined) {
        return res.status(403).json({
          success: false,
          message:
            "Employees cannot change permissions. Please contact an administrator.",
        });
      }
    }

    // ADMIN CAN UPDATE POSITION

    if (requesterIsAdmin && position !== undefined) {
      if (!String(position).trim()) {
        return res.status(400).json({
          success: false,
          message: "Position is required.",
        });
      }

      targetUser.position = String(position).trim();
    }

    // ADMIN CAN UPDATE ROLE

    if (requesterIsAdmin && role !== undefined) {
      const normalizedRole = String(role).trim().toLowerCase();

      if (!["admin", "employee"].includes(normalizedRole)) {
        return res.status(400).json({
          success: false,
          message: "Invalid role. Role must be admin or employee.",
        });
      }

      targetUser.role = normalizedRole;
    }

    // ADMIN CAN UPDATE PERMISSIONS

    if (requesterIsAdmin && permissions !== undefined) {
      let parsedPermissions;

      try {
        parsedPermissions =
          typeof permissions === "string"
            ? JSON.parse(permissions)
            : permissions;
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid permissions data.",
        });
      }

      if (
        !parsedPermissions ||
        typeof parsedPermissions !== "object" ||
        Array.isArray(parsedPermissions)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid permissions data.",
        });
      }

      const normalizedPermissions =
        normalizePermissions(parsedPermissions);

      targetUser.set("permissions", normalizedPermissions);

      targetUser.markModified("permissions");

      console.log(
        "SAVING USER PERMISSIONS:",
        JSON.stringify(normalizedPermissions, null, 2)
      );
    }

    // PROFILE IMAGE

    if (req.file) {
      targetUser.profileImage =
        `/uploads/profiles/${req.file.filename}`;
    }

    // SAVE USER

    await targetUser.save();

    // FETCH UPDATED USER

    const updatedUser = await User.findById(targetUser._id)
      .select("-password")
      .lean();

    console.log(
      "UPDATED USER PERMISSIONS:",
      JSON.stringify(updatedUser?.permissions, null, 2)
    );

    return res.status(200).json({
      success: true,
      message: "User updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("UPDATE USER ERROR:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email address is already in use.",
      });
    }

    if (error.name === "ValidationError") {
      const validationMessages = Object.values(error.errors)
        .map((item) => item.message)
        .join(", ");

      return res.status(400).json({
        success: false,
        message:
          validationMessages || "Invalid user information.",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Server error while updating user.",
    });
  }
};

// ============================================================
// DELETE USER
// DELETE /api/users/:id
// ============================================================

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (String(req.user?._id) === String(user._id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account.",
      });
    }

    await User.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "User deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE USER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Server error while deleting user.",
    });
  }
};

// ============================================================
// CHANGE OWN PASSWORD
// PUT /api/users/change-password
// ============================================================

export const changePassword = async (req, res) => {
  try {
    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = req.body;

    if (!currentPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password is required.",
      });
    }

    if (!newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password is required.",
      });
    }

    if (!confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Confirm password is required.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirm password do not match.",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters.",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!passwordMatches) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    const samePassword = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (samePassword) {
      return res.status(400).json({
        success: false,
        message:
          "New password must be different from your current password.",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);

    if (
      Object.prototype.hasOwnProperty.call(
        user,
        "mustChangePassword"
      )
    ) {
      user.mustChangePassword = false;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully.",
    });
  } catch (error) {
    console.error("CHANGE PASSWORD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Server error while changing password.",
    });
  }
};

// ============================================================
// ADMIN RESET USER PASSWORD
// POST /api/users/:id/reset-password
// ============================================================

export const resetUserPassword = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    let temporaryPassword = "";

    while (temporaryPassword.length < 10) {
      temporaryPassword = randomBytes(8)
        .toString("base64")
        .replace(/[^a-zA-Z0-9]/g, "");
    }

    temporaryPassword = temporaryPassword.substring(0, 10);

    user.password = await bcrypt.hash(temporaryPassword, 10);

    if (
      Object.prototype.hasOwnProperty.call(
        user,
        "mustChangePassword"
      )
    ) {
      user.mustChangePassword = true;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully.",
      temporaryPassword,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("RESET USER PASSWORD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Server error while resetting password.",
    });
  }
};
