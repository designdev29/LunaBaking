
import { requireAdmin } from "@/lib/auth-guard";
import { connectDB } from "@/lib/db";
import {
  errorResponse,
  handleApiError,
  successResponse,
} from "@/lib/api/response";
import Homepage from "@/models/homepage";

// POST /api/admin/homepage/publish
// Publish the currently saved homepage draft.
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

    const homepage = await Homepage.findOne({
      singletonKey: "primary",
    });

    if (!homepage) {
      return errorResponse(
        "Homepage content not found. Save a draft first.",
        404
      );
    }

    if (!homepage.sections || homepage.sections.length === 0) {
      return errorResponse(
        "Add at least one homepage section before publishing.",
        400
      );
    }

    const publishedAt = new Date();

    // Create a separate snapshot of the current draft.
    homepage.publishedContent = {
      sections: homepage.sections,
      seo: homepage.seo,
      publishedAt,
    };

    homepage.status = "published";
    homepage.publishedAt = publishedAt;

    await homepage.save();

    return successResponse(
      {
        status: homepage.status,
        publishedAt: homepage.publishedAt,
        publishedContent: homepage.publishedContent,
      },
      "Homepage published successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}
