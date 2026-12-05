
import { NextRequest } from "next/server";

import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guard";
import {
  errorResponse,
  handleApiError,
  successResponse,
} from "@/lib/api/response";
import { validateRequestBody } from "@/lib/api/validate";

import Course from "@/models/course";
import { courseContentSchema } from "@/schemas/course";

export async function GET() {
  try {
    const auth = await requireAdmin();

    if (!auth.authorized) {
      return errorResponse(auth.message, auth.status);
    }

    await connectDB();

    const courses = await Course.find({})
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    return successResponse(
      courses,
      "Courses retrieved successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin();

    if (!auth.authorized) {
      return errorResponse(auth.message, auth.status);
    }

    await connectDB();

    const validation = await validateRequestBody(
      request,
      courseContentSchema
    );

    if (!validation.success) {
      return validation.response;
    }

    const existingCourse = await Course.findOne({
      slug: validation.data.slug,
    }).select("_id");

    if (existingCourse) {
      return errorResponse(
        "A course with this slug already exists",
        409
      );
    }

    const course = await Course.create({
      ...validation.data,
      status: "draft",
      publishedContent: null,
      publishedAt: null,
    });

    return successResponse(
      course,
      "Course created successfully as draft",
      201
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return errorResponse(
        "A course with this slug already exists",
        409
      );
    }

    return handleApiError(error);
  }
}
