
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

import GalleryItem from "@/models/gallery-item";
import { galleryContentSchema } from "@/schemas/gallery";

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
      return errorResponse("Invalid gallery item ID", 400);
    }

    await connectDB();

    const item = await GalleryItem.findById(id).lean();

    if (!item) {
      return errorResponse("Gallery item not found", 404);
    }

    return successResponse(
      item,
      "Gallery item retrieved successfully"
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
      return errorResponse("Invalid gallery item ID", 400);
    }

    await connectDB();

    const validation = await validateRequestBody(
      request,
      galleryContentSchema
    );

    if (!validation.success) {
      return validation.response;
    }

    const existingItem = await GalleryItem.findById(id).select("_id");

    if (!existingItem) {
      return errorResponse("Gallery item not found", 404);
    }

    const updatedItem = await GalleryItem.findByIdAndUpdate(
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

    if (!updatedItem) {
      return errorResponse("Gallery item not found", 404);
    }

    return successResponse(
      updatedItem,
      "Gallery item draft updated successfully"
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
      return errorResponse("Invalid gallery item ID", 400);
    }

    await connectDB();

    const deletedItem = await GalleryItem.findByIdAndDelete(id);

    if (!deletedItem) {
      return errorResponse("Gallery item not found", 404);
    }

    return successResponse(
      { id: deletedItem._id },
      "Gallery item deleted successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}
