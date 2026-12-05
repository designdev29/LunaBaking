
import mongoose from "mongoose";
import { NextRequest } from "next/server";

import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guard";
import {
  errorResponse,
  handleApiError,
  successResponse,
} from "@/lib/api/response";

import GalleryItem from "@/models/gallery-item";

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
      return errorResponse("Invalid gallery item ID", 400);
    }

    await connectDB();

    const item = await GalleryItem.findById(id);

    if (!item) {
      return errorResponse("Gallery item not found", 404);
    }

    if (
      !item.category.trim() ||
      !item.image?.url.trim() ||
      !item.image?.publicId.trim() ||
      !item.image?.alt.trim()
    ) {
      return errorResponse(
        "Complete the required gallery fields before publishing",
        422
      );
    }

    const publishedAt = new Date();

    item.publishedContent = {
      title: item.title,
      caption: item.caption,
      category: item.category,
      image: {
        url: item.image.url,
        publicId: item.image.publicId,
        alt: item.image.alt,
      },
      isVisibleOnGallery: item.isVisibleOnGallery,
      isVisibleOnHomepage: item.isVisibleOnHomepage,
      displayOrder: item.displayOrder,
      publishedAt,
    };

    item.status = "published";
    item.publishedAt = publishedAt;

    await item.save();

    return successResponse(
      {
        id: item._id,
        status: item.status,
        publishedAt: item.publishedAt,
      },
      "Gallery item published successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}
