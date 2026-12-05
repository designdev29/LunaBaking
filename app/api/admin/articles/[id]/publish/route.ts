
import mongoose from "mongoose";
import { NextRequest } from "next/server";

import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guard";
import {
  errorResponse,
  handleApiError,
  successResponse,
} from "@/lib/api/response";

import Article from "@/models/article";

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
      return errorResponse("Invalid article ID", 400);
    }

    await connectDB();

    const article = await Article.findById(id);

    if (!article) {
      return errorResponse("Article not found", 404);
    }

    if (
      !article.title.trim() ||
      !article.slug.trim() ||
      !article.excerpt.trim() ||
      !article.content.trim() ||
      !article.category.trim()
    ) {
      return errorResponse(
        "Complete all required article fields before publishing",
        422
      );
    }

    const publishedAt = new Date();

    article.publishedContent = {
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      content: article.content,
      category: article.category,
      tags: [...article.tags],
      coverImage: article.coverImage
        ? {
            url: article.coverImage.url,
            publicId: article.coverImage.publicId,
            alt: article.coverImage.alt,
          }
        : null,
      coverCaption: article.coverCaption ?? "",
      author: {
        name: article.author.name,
        designation: article.author.designation,
      },
      publishDate: article.publishDate ?? "",
      readMinutes: article.readMinutes ?? null,
      isFeatured: article.isFeatured,
      displayOrder: article.displayOrder,
      seo: {
        title: article.seo.title,
        description: article.seo.description,
      },
      publishedAt,
    };

    article.status = "published";
    article.publishedAt = publishedAt;

    await article.save();

    return successResponse(
      {
        id: article._id,
        status: article.status,
        publishedAt: article.publishedAt,
      },
      "Article published successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}
