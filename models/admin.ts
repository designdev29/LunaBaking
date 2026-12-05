
import { Schema, Model } from "mongoose";
import { defineModel } from "../lib/define-model";

export interface IAdmin {
  accountKey: "primary";
  email: string;
  passwordHash: string;
  isActive: boolean;
  lastLoginAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const adminSchema = new Schema<IAdmin>(
  {
    accountKey: {
      type: String,
      enum: ["primary"],
      default: "primary",
      unique: true,
      required: true,
      immutable: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const Admin: Model<IAdmin> =
  defineModel<IAdmin>("Admin", adminSchema);

export default Admin;
