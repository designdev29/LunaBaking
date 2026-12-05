
import mongoose from "mongoose";
import { NextRequest } from "next/server";

import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guard";
import {
  errorResponse,
  handleApiError,
  successResponse,
} from "@/lib/api/response";

import Testimonial from "@/models/testimonial";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(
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

    const testimonial = await Testimonial.findById(id);

    if (!testimonial) {
      return errorResponse("Testimonial not found", 404);
    }

    if (
      !testimonial.studentName.trim() ||
      !testimonial.review.trim() ||
      !Number.isInteger(testimonial.rating) ||
      testimonial.rating < 1 ||
      testimonial.rating > 5
    ) {
      return errorResponse(
        "Complete the required testimonial fields before publishing",
        422
      );
    }

    const publishedAt = new Date();

    testimonial.publishedContent = {
      studentName: testimonial.studentName,
      courseName: testimonial.courseName,
      review: testimonial.review,
      rating: testimonial.rating,
      studentImage: testimonial.studentImage
        ? {
            url: testimonial.studentImage.url,
            publicId: testimonial.studentImage.publicId,
            alt: testimonial.studentImage.alt,
          }
        : null,
      isFeatured: testimonial.isFeatured,
      displayOrder: testimonial.displayOrder,
      publishedAt,
    };

    testimonial.status = "published";
    testimonial.publishedAt = publishedAt;

    await testimonial.save();

    return successResponse(
      {
        id: testimonial._id,
        status: testimonial.status,
        publishedAt: testimonial.publishedAt,
      },
      "Testimonial published successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Unpublish: removes the testimonial from the website and keeps it in the
 * admin as a draft (the published snapshot is cleared).
 */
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

    const testimonial = await Testimonial.findById(id);

    if (!testimonial) {
      return errorResponse("Testimonial not found", 404);
    }

    testimonial.publishedContent = null;
    testimonial.status = "draft";
    testimonial.publishedAt = null;

    await testimonial.save();

    return successResponse(
      { id: testimonial._id, status: testimonial.status },
      "Testimonial unpublished successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}
