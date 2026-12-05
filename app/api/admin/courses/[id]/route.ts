
import mongoose from "mongoose";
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

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const auth = await requireAdmin();

    if (!auth.authorized) {
      return errorResponse(auth.message, auth.status);
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return errorResponse("Invalid course ID", 400);
    }

    await connectDB();

    const course = await Course.findById(id).lean();

    if (!course) {
      return errorResponse("Course not found", 404);
    }

    return successResponse(
      course,
      "Course retrieved successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const auth = await requireAdmin();

    if (!auth.authorized) {
      return errorResponse(auth.message, auth.status);
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return errorResponse("Invalid course ID", 400);
    }

    await connectDB();

    const validation = await validateRequestBody(
      request,
      courseContentSchema
    );

    if (!validation.success) {
      return validation.response;
    }

    const existingCourse = await Course.findById(id).select("_id");

    if (!existingCourse) {
      return errorResponse("Course not found", 404);
    }

    const duplicateSlug = await Course.findOne({
      slug: validation.data.slug,
      _id: { $ne: id },
    }).select("_id");

    if (duplicateSlug) {
      return errorResponse(
        "A course with this slug already exists",
        409
      );
    }

    const updatedCourse = await Course.findByIdAndUpdate(
      id,
      {
        $set: {
          ...validation.data,
          status: "draft",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedCourse) {
      return errorResponse("Course not found", 404);
    }

    return successResponse(
      updatedCourse,
      "Course draft updated successfully"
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

export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const auth = await requireAdmin();

    if (!auth.authorized) {
      return errorResponse(auth.message, auth.status);
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return errorResponse("Invalid course ID", 400);
    }

    await connectDB();

    const deletedCourse = await Course.findByIdAndDelete(id);

    if (!deletedCourse) {
      return errorResponse("Course not found", 404);
    }

    return successResponse(
      { id: deletedCourse._id },
      "Course deleted successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}
