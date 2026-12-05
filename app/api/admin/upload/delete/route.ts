
import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth-guard";
import { deleteImage } from "@/lib/cloudinary-delete";
import { isImageInUse } from "@/lib/image-references";
import { handleApiError } from "@/lib/api/response";
import { imageDeleteSchema } from "@/schemas/image-upload";

export async function DELETE(request: Request) {
  try {
    // Verify admin authentication.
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

    // Parse and validate the request body.
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request body",
        },
        { status: 400 }
      );
    }

    const validation = imageDeleteSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Image deletion validation failed",
          errors: validation.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 422 }
      );
    }

    const { publicId } = validation.data;

    // Prevent deletion if any content still references the image.
    const imageInUse = await isImageInUse(publicId);

    if (imageInUse) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This image is currently being used by website content and cannot be deleted.",
        },
        { status: 409 }
      );
    }

    // Delete the image from Cloudinary.
    const deleted = await deleteImage(publicId);

    if (!deleted) {
      return NextResponse.json(
        {
          success: false,
          message: "Image was not found in Cloudinary",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Image deleted successfully",
        data: {
          publicId,
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
