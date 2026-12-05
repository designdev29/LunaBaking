
import { NextResponse } from "next/server";

import SiteSettings from "@/models/site-settings";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guard";
import {
  errorResponse,
  handleApiError,
} from "@/lib/api/response";

// POST /api/admin/site-settings/publish
// Publish the current settings draft.
export async function POST() {
  try {
    const authorization = await requireAdmin();

    if (!authorization.authorized) {
      return errorResponse(
        authorization.message,
        authorization.status
      );
    }

    await connectDB();

    const settings = await SiteSettings.findOne({
      singletonKey: "primary",
    });

    if (!settings) {
      return errorResponse("Site settings not found", 404);
    }

    const publishedAt = new Date();

    settings.publishedContent = {
      contact: {
        email: settings.contact.email,
        phone: settings.contact.phone,
        whatsapp: settings.contact.whatsapp,
        address: settings.contact.address,
        googleMapsUrl: settings.contact.googleMapsUrl,
        academyName: settings.contact.academyName ?? "",
        openingHours: settings.contact.openingHours ?? "",
      },

      socialLinks: {
        instagram: settings.socialLinks.instagram,
        facebook: settings.socialLinks.facebook,
        youtube: settings.socialLinks.youtube,
      },

      footer: {
        description: settings.footer.description,
        copyrightText: settings.footer.copyrightText,
      },

      seo: {
        siteTitle: settings.seo.siteTitle,
        siteDescription: settings.seo.siteDescription,
      },

      publishedAt,
    };

    settings.status = "published";
    settings.publishedAt = publishedAt;

    await settings.save();

    return NextResponse.json(
      {
        success: true,
        message: "Site settings published successfully",
        data: {
          status: settings.status,
          publishedAt: settings.publishedAt,
        },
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
