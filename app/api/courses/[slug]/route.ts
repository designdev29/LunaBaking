
import { NextRequest } from "next/server";

import { connectDB } from "@/lib/db";
import {
  errorResponse,
  handleApiError,
  successResponse,
} from "@/lib/api/response";

import Course from "@/models/course";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const { slug } = await params;

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return errorResponse("Invalid course slug", 400);
    }

    await connectDB();

    const course = await Course.findOne({
      "publishedContent.slug": slug,
      publishedContent: { $ne: null },
    })
      .select("publishedContent")
      .lean();

    if (!course?.publishedContent) {
      return errorResponse("Course not found", 404);
    }

    return successResponse(
      course.publishedContent,
      "Published course retrieved successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}
