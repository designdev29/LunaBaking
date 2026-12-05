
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

import Article from "@/models/article";
import { articleContentSchema } from "@/schemas/article";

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
      return errorResponse("Invalid article ID", 400);
    }

    await connectDB();

    const article = await Article.findById(id).lean();

    if (!article) {
      return errorResponse("Article not found", 404);
    }

    return successResponse(
      article,
      "Article retrieved successfully"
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
      return errorResponse("Invalid article ID", 400);
    }

    await connectDB();

    const validation = await validateRequestBody(
      request,
      articleContentSchema
    );

    if (!validation.success) {
      return validation.response;
    }

    const existingArticle = await Article.findById(id).select("_id");

    if (!existingArticle) {
      return errorResponse("Article not found", 404);
    }

    const duplicateSlug = await Article.findOne({
      slug: validation.data.slug,
      _id: { $ne: id },
    }).select("_id");

    if (duplicateSlug) {
      return errorResponse(
        "An article with this slug already exists",
        409
      );
    }

    const updatedArticle = await Article.findByIdAndUpdate(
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

    if (!updatedArticle) {
      return errorResponse("Article not found", 404);
    }

    return successResponse(
      updatedArticle,
      "Article draft updated successfully"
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
      return errorResponse("Invalid article ID", 400);
    }

    await connectDB();

    const deletedArticle = await Article.findByIdAndDelete(id);

    if (!deletedArticle) {
      return errorResponse("Article not found", 404);
    }

    return successResponse(
      { id: deletedArticle._id },
      "Article deleted successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}
