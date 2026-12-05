import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth-guard";
import { errorResponse, handleApiError } from "@/lib/api/response";
import { connectDB } from "@/lib/db";
import FaqPage from "@/models/faq-page";

// POST /api/admin/faqs/publish
// Publish the saved FAQ draft. Every question needs an answer first.
export async function POST() {
  try {
    const authorization = await requireAdmin();
    if (!authorization.authorized) {
      return errorResponse(authorization.message, authorization.status);
    }

    await connectDB();
    const faqs = await FaqPage.findOne({ singletonKey: "primary" });
    if (!faqs) return errorResponse("Save the FAQs before publishing", 404);

    const unanswered = faqs.groups.flatMap((group) =>
      group.questions.filter((item) => !item.answer?.trim()).map((item) => item.question)
    );
    if (unanswered.length > 0) {
      return errorResponse(
        `Add an answer before publishing: ${unanswered.map((question) => `“${question}”`).join(", ")}`,
        422
      );
    }

    const publishedAt = new Date();
    faqs.publishedContent = {
      groups: faqs.groups.map((group) => ({
        key: group.key,
        questions: group.questions.map((item) => ({ question: item.question, answer: item.answer })),
      })),
      publishedAt,
    };
    faqs.status = "published";
    faqs.publishedAt = publishedAt;
    await faqs.save();

    return NextResponse.json(
      {
        success: true,
        message: "FAQs published successfully",
        data: { status: faqs.status, publishedAt: faqs.publishedAt },
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
