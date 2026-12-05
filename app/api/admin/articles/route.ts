
import { NextRequest } from "next/server";

import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guard";
import {
  errorResponse,
  handleApiError,
  successResponse,
} from "@/lib/api/response";
import { validateRequestBody } from "@/lib/api/validate";

import Article from "@/models/article";
import { articleContentSchema } from "@/schemas/article";

export async function GET() {
  try {
    const auth = await requireAdmin();

    if (!auth.authorized) {
      return errorResponse(auth.message, auth.status);
    }

    await connectDB();

    const articles = await Article.find({})
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    return successResponse(
      articles,
      "Articles retrieved successfully"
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
      articleContentSchema
    );

    if (!validation.success) {
      return validation.response;
    }

    const existingArticle = await Article.findOne({
      slug: validation.data.slug,
    }).select("_id");

    if (existingArticle) {
      return errorResponse(
        "An article with this slug already exists",
        409
      );
    }

    const article = await Article.create({
      ...validation.data,
      status: "draft",
      publishedContent: null,
      publishedAt: null,
    });

    return successResponse(
      article,
      "Article created successfully as draft",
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
        "An article with this slug already exists",
        409
      );
    }

    return handleApiError(error);
  }
}
