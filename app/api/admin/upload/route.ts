
import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth-guard";
import {
  uploadImage,
  InvalidImageError,
} from "@/lib/cloudinary-upload";
import { MAX_IMAGE_SIZE, imageUploadSchema } from "@/schemas/image-upload";
import { handleApiError } from "@/lib/api/response";

export async function POST(request: Request) {
  try {
    // Verify administrator authentication.
    const auth = await requireAdmin();

    if (!auth.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: auth.message,
        },
        { status: auth.status }
      );
    }

    // Reject oversized requests before parsing.
    const contentLength = request.headers.get("content-length");

    if (
      contentLength &&
      Number(contentLength) > MAX_IMAGE_SIZE + 100 * 1024
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Image request is too large",
        },
        { status: 413 }
      );
    }

    // Read multipart form data.
    const formData = await request.formData();

    const validation = imageUploadSchema.safeParse({
      file: formData.get("file"),
      folder: formData.get("folder"),
    });

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Image validation failed",
          errors: validation.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 422 }
      );
    }

    // Upload validated image to Cloudinary.
    const uploadedImage = await uploadImage(validation.data);

    return NextResponse.json(
      {
        success: true,
        message: "Image uploaded successfully",
        data: uploadedImage,
      },
      {
        status: 201,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    if (error instanceof InvalidImageError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 422 }
      );
    }

    return handleApiError(error);
  }
}
