
import { connectDB } from "@/lib/db";
import {
  errorResponse,
  handleApiError,
  successResponse,
} from "@/lib/api/response";
import AboutPage from "@/models/about-page";

// GET /api/about
// Return only the published About page content.
export async function GET() {
  try {
    await connectDB();

    const aboutPage = await AboutPage.findOne({
      singletonKey: "primary",
    }).select("publishedContent");

    if (!aboutPage?.publishedContent) {
      return errorResponse(
        "About page content has not been published yet",
        404
      );
    }

    return successResponse(
      aboutPage.publishedContent,
      "Published About page retrieved successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}
