
import { connectDB } from "@/lib/db";
import {
  handleApiError,
  successResponse,
} from "@/lib/api/response";
import Article from "@/models/article";

export async function GET() {
  try {
    await connectDB();

    const articles = await Article.find({
      publishedContent: { $ne: null },
    })
      .select("publishedContent")
      .lean();

    const publishedArticles = articles
      .map((article) => article.publishedContent)
      .filter(
        (article): article is NonNullable<typeof article> =>
          article !== null && article !== undefined
      )
      .sort((a, b) => a.displayOrder - b.displayOrder);

    return successResponse(
      publishedArticles,
      "Published articles retrieved successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}
