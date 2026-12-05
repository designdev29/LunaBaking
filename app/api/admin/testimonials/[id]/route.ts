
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

import Testimonial from "@/models/testimonial";
import { testimonialContentSchema } from "@/schemas/testimonial";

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
      return errorResponse("Invalid testimonial ID", 400);
    }

    await connectDB();

    const testimonial = await Testimonial.findById(id).lean();

    if (!testimonial) {
      return errorResponse("Testimonial not found", 404);
    }

    return successResponse(
      testimonial,
      "Testimonial retrieved successfully"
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
      return errorResponse("Invalid testimonial ID", 400);
    }

    await connectDB();

    const validation = await validateRequestBody(
      request,
      testimonialContentSchema
    );

    if (!validation.success) {
      return validation.response;
    }

    const existingTestimonial =
      await Testimonial.findById(id).select("_id");

    if (!existingTestimonial) {
      return errorResponse("Testimonial not found", 404);
    }

    const updatedTestimonial =
      await Testimonial.findByIdAndUpdate(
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

    if (!updatedTestimonial) {
      return errorResponse("Testimonial not found", 404);
    }

    return successResponse(
      updatedTestimonial,
      "Testimonial draft updated successfully"
    );
  } catch (error) {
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
      return errorResponse("Invalid testimonial ID", 400);
    }

    await connectDB();

    const deletedTestimonial =
      await Testimonial.findByIdAndDelete(id);

    if (!deletedTestimonial) {
      return errorResponse("Testimonial not found", 404);
    }

    return successResponse(
      { id: deletedTestimonial._id },
      "Testimonial deleted successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}
