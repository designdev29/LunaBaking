
import { connectDB } from "@/lib/db";
import {
  errorResponse,
  handleApiError,
  successResponse,
} from "@/lib/api/response";
import Article from "@/models/article";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const { slug } = await params;

    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return errorResponse("Invalid article slug", 400);
    }

    await connectDB();

    const article = await Article.findOne({
      "publishedContent.slug": slug,
      publishedContent: { $ne: null },
    })
      .select("publishedContent")
      .lean();

    if (!article || !article.publishedContent) {
      return errorResponse("Article not found", 404);
    }

    return successResponse(
      article.publishedContent,
      "Published article retrieved successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}
