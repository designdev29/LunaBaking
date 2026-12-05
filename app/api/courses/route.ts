
import { connectDB } from "@/lib/db";
import {
  handleApiError,
  successResponse,
} from "@/lib/api/response";
import Course from "@/models/course";

export async function GET() {
  try {
    await connectDB();

    const courses = await Course.find({
      publishedContent: { $ne: null },
    })
      .select("publishedContent")
      .lean();

    const publishedCourses = courses
      .map((course) => course.publishedContent)
      .filter(
        (course): course is NonNullable<typeof course> =>
          course !== null && course !== undefined
      )
      .sort((a, b) => a.displayOrder - b.displayOrder);

    return successResponse(
      publishedCourses,
      "Published courses retrieved successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}
