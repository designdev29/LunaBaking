
import { connectDB } from "@/lib/db";
import {
  errorResponse,
  handleApiError,
  successResponse,
} from "@/lib/api/response";
import Homepage from "@/models/homepage";

// GET /api/homepage
// Return only the published homepage content.
export async function GET() {
  try {
    await connectDB();

    const homepage = await Homepage.findOne({
      singletonKey: "primary",
    }).select("publishedContent");

    if (!homepage?.publishedContent) {
      return errorResponse(
        "Homepage content has not been published yet",
        404
      );
    }

    return successResponse(
      homepage.publishedContent,
      "Published homepage retrieved successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}
