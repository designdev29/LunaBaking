
import mongoose from "mongoose";

import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import Admin from "@/models/admin";

export async function requireAdmin() {
  const session = await auth();
  const adminId = session?.user?.id;

  if (!adminId || !mongoose.isValidObjectId(adminId)) {
    return {
      authorized: false as const,
      status: 401,
      message: "Authentication required",
    };
  }

  await connectDB();

  const admin = await Admin.findOne({
    _id: adminId,
    accountKey: "primary",
    isActive: true,
  }).select("_id email");

  if (!admin) {
    return {
      authorized: false as const,
      status: 403,
      message: "Administrator access is disabled",
    };
  }

  return {
    authorized: true as const,
    admin,
  };
}
