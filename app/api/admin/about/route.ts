
import { NextResponse } from "next/server";

import AboutPage from "@/models/about-page";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guard";
import {
  errorResponse,
  handleApiError,
} from "@/lib/api/response";
import { validateRequestBody } from "@/lib/api/validate";
import { aboutPageContentSchema } from "@/schemas/about-page";

// GET /api/admin/about
// Retrieve editable About page content.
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

    const aboutPage = await AboutPage.findOneAndUpdate(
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

    if (!aboutPage) {
      return errorResponse(
        "Unable to initialize About page content",
        500
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "About page retrieved successfully",
        data: aboutPage,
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

// PUT /api/admin/about
// Save About page content as a draft.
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
      aboutPageContentSchema
    );

    if (!validation.success) {
      return validation.response;
    }

    await connectDB();

    const aboutPage = await AboutPage.findOneAndUpdate(
      { singletonKey: "primary" },
      {
        $set: {
          introduction: validation.data.introduction,
          story: validation.data.story,
          instructor: validation.data.instructor,
          highlights: validation.data.highlights,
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

    if (!aboutPage) {
      return errorResponse(
        "Unable to save About page draft",
        500
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "About page draft saved successfully",
        data: aboutPage,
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
