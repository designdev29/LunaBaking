
import mongoose from "mongoose";
import { NextRequest } from "next/server";

import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guard";
import {
  errorResponse,
  handleApiError,
  successResponse,
} from "@/lib/api/response";

import Course from "@/models/course";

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
      return errorResponse("Invalid course ID", 400);
    }

    await connectDB();

    const course = await Course.findById(id);

    if (!course) {
      return errorResponse("Course not found", 404);
    }

    if (
      !course.title.trim() ||
      !course.slug.trim() ||
      !course.shortDescription.trim() ||
      !course.description.trim()
    ) {
      return errorResponse(
        "Complete all required course fields before publishing",
        422
      );
    }

    const publishedAt = new Date();

    course.publishedContent = {
      title: course.title,
      slug: course.slug,
      shortDescription: course.shortDescription,
      description: course.description,
      coverImage: course.coverImage
  ? {
      url: course.coverImage.url,
      publicId: course.coverImage.publicId,
      alt: course.coverImage.alt,
    }
  : null,
      images: course.images.map((image) => ({
        url: image.url,
        publicId: image.publicId,
        alt: image.alt,
      })),
      duration: course.duration ?? "",
      fee: course.fee
        ? {
            amount: course.fee.amount,
            currency: course.fee.currency,
          }
        : null,
      classFormat: course.classFormat,
      nextBatch: course.nextBatch ?? "",
      certificateOnCompletion: course.certificateOnCompletion ?? false,
      whoCanJoin: [...course.whoCanJoin],
      learningOutcomes: [...course.learningOutcomes],
      syllabus: course.syllabus.map((item) => ({
        title: item.title,
        description: item.description,
        topics: [...item.topics],
        displayOrder: item.displayOrder,
      })),
      isFeatured: course.isFeatured,
      displayOrder: course.displayOrder,
      seo: {
        title: course.seo.title,
        description: course.seo.description,
      },
      publishedAt,
    };

    course.status = "published";
    course.publishedAt = publishedAt;

    await course.save();

    return successResponse(
      {
        id: course._id,
        status: course.status,
        publishedAt: course.publishedAt,
      },
      "Course published successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}
