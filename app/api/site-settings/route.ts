
import { NextResponse } from "next/server";

import SiteSettings from "@/models/site-settings";
import { connectDB } from "@/lib/db";
import {
  errorResponse,
  handleApiError,
} from "@/lib/api/response";

// GET /api/site-settings
// Return only published site settings.
export async function GET() {
  try {
    await connectDB();

    const settings = await SiteSettings.findOne({
      singletonKey: "primary",
      publishedContent: { $ne: null },
    })
      .select("publishedContent")
      .lean();

    if (!settings?.publishedContent) {
      return errorResponse(
        "Published site settings not found",
        404
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Published site settings retrieved successfully",
        data: settings.publishedContent,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
