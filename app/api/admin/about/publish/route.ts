
import { requireAdmin } from "@/lib/auth-guard";
import { connectDB } from "@/lib/db";
import {
  errorResponse,
  handleApiError,
  successResponse,
} from "@/lib/api/response";
import AboutPage from "@/models/about-page";

// POST /api/admin/about/publish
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

    const aboutPage = await AboutPage.findOne({
      singletonKey: "primary",
    });

    if (!aboutPage) {
      return errorResponse(
        "About page content not found. Save a draft first.",
        404
      );
    }

    const hasContent =
      aboutPage.introduction.heading.trim() ||
      aboutPage.introduction.description.trim() ||
      aboutPage.story.heading.trim() ||
      aboutPage.story.paragraphs.some((paragraph) => paragraph.trim()) ||
      aboutPage.instructor.name.trim() ||
      aboutPage.instructor.biography.trim() ||
      aboutPage.highlights.length > 0;

    if (!hasContent) {
      return errorResponse(
        "Add About page content before publishing.",
        400
      );
    }

    const publishedAt = new Date();

  aboutPage.publishedContent = {
  introduction: {
    ...aboutPage.introduction,
    image: aboutPage.introduction.image
      ? { ...aboutPage.introduction.image }
      : null,
  },

  story: {
    ...aboutPage.story,
    paragraphs: [...aboutPage.story.paragraphs],
    image: aboutPage.story.image
      ? { ...aboutPage.story.image }
      : null,
  },

  instructor: {
    name: aboutPage.instructor.name,
    designation: aboutPage.instructor.designation,
    qualification: aboutPage.instructor.qualification ?? "",
    experience: aboutPage.instructor.experience ?? "",
    biography: aboutPage.instructor.biography,
    image: aboutPage.instructor.image
      ? { ...aboutPage.instructor.image }
      : null,
  },

  highlights: aboutPage.highlights.map((item) => ({
    title: item.title,
    description: item.description,
    displayOrder: item.displayOrder,
  })),

  seo: {
    ...aboutPage.seo,
  },

  publishedAt,
};
    aboutPage.status = "published";
    aboutPage.publishedAt = publishedAt;

    await aboutPage.save();

    return successResponse(
      {
        status: aboutPage.status,
        publishedAt: aboutPage.publishedAt,
        publishedContent: aboutPage.publishedContent,
      },
      "About page published successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}
