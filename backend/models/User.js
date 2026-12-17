
import mongoose from "mongoose";

// ============================================================
// PERMISSION SCHEMA
// ============================================================

const permissionSchema = new mongoose.Schema(
  {
    view: {
      type: Boolean,
      default: true,
    },
    add: {
      type: Boolean,
      default: false,
    },
    edit: {
      type: Boolean,
      default: false,
    },
    delete: {
      type: Boolean,
      default: false,
    },
  },
  {
    _id: false,
  }
);

// ============================================================
// USER SCHEMA
// ============================================================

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
      trim: true,
      lowercase: true,
    },

    password: {
      type: String,
      required: true,
    },

    address: {
      type: String,
      default: "",
    },

    position: {
      type: String,
      required: true,
      trim: true,
    },

    role: {
      type: String,
      enum: ["admin", "employee"],
      default: "employee",
    },

    profileImage: {
      type: String,
      default: "",
    },

    // ========================================================
    // USER PERMISSIONS
    // ========================================================

    permissions: {
      factoryCard: {
        type: permissionSchema,
        default: () => ({}),
      },

      customer: {
        type: permissionSchema,
        default: () => ({}),
      },

      product: {
        type: permissionSchema,
        default: () => ({}),
      },

      machineOperationLog: {
        type: permissionSchema,
        default: () => ({}),
      },

      ticket: {
        type: permissionSchema,
        default: () => ({}),
      },

      milledRunSheet: {
        type: permissionSchema,
        default: () => ({}),
      },
    },
  },
  {
    timestamps: true,
  }
);

// ============================================================
// MODEL
// ============================================================

const User = mongoose.model("User", userSchema);

export default User;
