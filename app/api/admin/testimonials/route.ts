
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

export async function GET() {
  try {
    const auth = await requireAdmin();

    if (!auth.authorized) {
      return errorResponse(auth.message, auth.status);
    }

    await connectDB();

    const testimonials = await Testimonial.find({})
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    return successResponse(
      testimonials,
      "Testimonials retrieved successfully"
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
      testimonialContentSchema
    );

    if (!validation.success) {
      return validation.response;
    }

    const testimonial = await Testimonial.create({
      ...validation.data,
      status: "draft",
      publishedContent: null,
      publishedAt: null,
    });

    return successResponse(
      testimonial,
      "Testimonial created successfully as draft",
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}
