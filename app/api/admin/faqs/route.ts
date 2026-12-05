import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth-guard";
import { errorResponse, handleApiError } from "@/lib/api/response";
import { validateRequestBody } from "@/lib/api/validate";
import { connectDB } from "@/lib/db";
import FaqPage from "@/models/faq-page";
import { faqPageContentSchema } from "@/schemas/faq-page";

const noStore = { headers: { "Cache-Control": "private, no-store" } };

// GET /api/admin/faqs
// The saved FAQ draft and the last published version (null if never saved).
export async function GET() {
  try {
    const authorization = await requireAdmin();
    if (!authorization.authorized) {
      return errorResponse(authorization.message, authorization.status);
    }

    await connectDB();
    const faqs = await FaqPage.findOne({ singletonKey: "primary" }).lean();

    return NextResponse.json(
      { success: true, message: "FAQs retrieved successfully", data: faqs },
      noStore
    );
  } catch (error) {
    return handleApiError(error);
  }
}

// PUT /api/admin/faqs
// Save all four groups as a draft without changing publishedContent.
// Creates the single FAQ document on first save (upsert, never a duplicate).
export async function PUT(request: Request) {
  try {
    const authorization = await requireAdmin();
    if (!authorization.authorized) {
      return errorResponse(authorization.message, authorization.status);
    }

    const validation = await validateRequestBody(request, faqPageContentSchema);
    if (!validation.success) return validation.response;

    await connectDB();

    const faqs = await FaqPage.findOneAndUpdate(
      { singletonKey: "primary" },
      {
        $set: { groups: validation.data.groups, status: "draft" },
        $setOnInsert: { singletonKey: "primary" },
      },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );

    if (!faqs) return errorResponse("Unable to save the FAQ draft", 500);

    return NextResponse.json(
      { success: true, message: "FAQ draft saved successfully", data: faqs },
      noStore
    );
  } catch (error) {
    return handleApiError(error);
  }
}
