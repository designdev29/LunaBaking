
import { NextResponse } from "next/server";

import Homepage from "@/models/homepage";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guard";
import {
  errorResponse,
  handleApiError,
} from "@/lib/api/response";
import { validateRequestBody } from "@/lib/api/validate";
import { homepageContentSchema } from "@/schemas/homepage";

// GET /api/admin/homepage
// Retrieve the editable draft and the last published version.
export async function GET() {
  try {
    const authorization = await requireAdmin();

    if (!authorization.authorized) {
      return errorResponse(
        authorization.message,
        authorization.status
      );
    }

    await connectDB();

   const homepage = await Homepage.findOneAndUpdate(
  { singletonKey: "primary" },
  {
    $setOnInsert: {
      singletonKey: "primary",
    },
  },
  {
    upsert: true,
    new: true,
    setDefaultsOnInsert: true,
    runValidators: true,
  }
);


    if (!homepage) {
      return errorResponse(
        "Unable to initialize homepage content",
        500
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Homepage retrieved successfully",
        data: homepage,
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    return handleApiError(error);
  }
}

// PUT /api/admin/homepage
// Save homepage content as a draft.
// This never changes the published snapshot.
export async function PUT(request: Request) {
  try {
    const authorization = await requireAdmin();

    if (!authorization.authorized) {
      return errorResponse(
        authorization.message,
        authorization.status
      );
    }

    const validation = await validateRequestBody(
      request,
      homepageContentSchema
    );

    if (!validation.success) {
      return validation.response;
    }

    await connectDB();

    const homepage = await Homepage.findOneAndUpdate(
      { singletonKey: "primary" },
      {
        $set: {
          sections: validation.data.sections,
          seo: validation.data.seo,
          status: "draft",
        },
        $setOnInsert: {
          singletonKey: "primary",
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    if (!homepage) {
      return errorResponse(
        "Unable to save homepage draft",
        500
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Homepage draft saved successfully",
        data: homepage,
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
