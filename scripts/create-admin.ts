
import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Admin from "../models/admin";
import { connectDB } from "../lib/db";

loadEnvConfig(process.cwd());

async function createAdmin() {
  try {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error(
        "ADMIN_EMAIL and ADMIN_PASSWORD must be configured."
      );
    }

    if (password.length < 12) {
      throw new Error("Admin password must contain at least 12 characters.");
    }

    await connectDB();

    const existingAdmin = await Admin.findOne({
      accountKey: "primary",
    });

    if (existingAdmin) {
      throw new Error(
        "The primary admin already exists. Initialization stopped."
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await Admin.create({
      accountKey: "primary",
      email,
      passwordHash,
      isActive: true,
    });

    console.log("Primary admin created successfully.");
    console.log(`Admin email: ${email}`);
  } catch (error) {
    console.error("Admin initialization failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
