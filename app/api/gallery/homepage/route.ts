
import { connectDB } from "@/lib/db";
import {
  handleApiError,
  successResponse,
} from "@/lib/api/response";

import GalleryItem from "@/models/gallery-item";

export async function GET() {
  try {
    await connectDB();

    const items = await GalleryItem.find({
      "publishedContent.isVisibleOnHomepage": true,
      publishedContent: { $ne: null },
    })
      .select("publishedContent")
      .lean();

    const publishedItems = items
      .map((item) => item.publishedContent)
      .filter(
        (item): item is NonNullable<typeof item> =>
          item !== null && item !== undefined
      )
      .sort((a, b) => a.displayOrder - b.displayOrder);

    return successResponse(
      publishedItems,
      "Homepage gallery items retrieved successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}
