
import { NextResponse } from "next/server";

import SiteSettings from "@/models/site-settings";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guard";
import {
  errorResponse,
  handleApiError,
} from "@/lib/api/response";
import { validateRequestBody } from "@/lib/api/validate";
import { siteSettingsContentSchema } from "@/schemas/site-settings";

// GET /api/admin/site-settings
// Retrieve editable settings and the last published version.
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

    const settings = await SiteSettings.findOneAndUpdate(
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

    if (!settings) {
      return errorResponse(
        "Unable to initialize site settings",
        500
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Site settings retrieved successfully",
        data: settings,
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

// PUT /api/admin/site-settings
// Save settings as a draft without changing publishedContent.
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
      siteSettingsContentSchema
    );

    if (!validation.success) {
      return validation.response;
    }

    await connectDB();

    const settings = await SiteSettings.findOneAndUpdate(
      { singletonKey: "primary" },
      {
        $set: {
          contact: validation.data.contact,
          socialLinks: validation.data.socialLinks,
          footer: validation.data.footer,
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

    if (!settings) {
      return errorResponse(
        "Unable to save site settings draft",
        500
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Site settings draft saved successfully",
        data: settings,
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
