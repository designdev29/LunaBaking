import { NextRequest } from "next/server";

import { checkCakeDraft, isDuplicateKey } from "@/lib/api/cakes";
import { errorResponse, handleApiError, successResponse } from "@/lib/api/response";
import { validateRequestBody } from "@/lib/api/validate";
import { requireAdmin } from "@/lib/auth-guard";
import { connectDB } from "@/lib/db";
import Cake from "@/models/cake";
import { cakeContentSchema } from "@/schemas/cake";

/** Every cake, drafts included, in website order. */
export async function GET() {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return errorResponse(auth.message, auth.status);

    await connectDB();
    const cakes = await Cake.find({}).sort({ displayOrder: 1, createdAt: -1 }).lean();
    return successResponse(cakes, "Cakes retrieved successfully");
  } catch (error) {
    return handleApiError(error);
  }
}

/** Creates a cake as a draft at the end of the list. */
export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return errorResponse(auth.message, auth.status);

    await connectDB();
    const validation = await validateRequestBody(request, cakeContentSchema, 64 * 1024);
    if (!validation.success) return validation.response;

    const problem = await checkCakeDraft(validation.data);
    if (problem) return problem;

    const last = await Cake.findOne({}).sort({ displayOrder: -1 }).select("displayOrder").lean();
    const cake = await Cake.create({
      ...validation.data,
      displayOrder: Math.min(10000, last ? last.displayOrder + 1 : 0),
      status: "draft",
      publishedContent: null,
      publishedAt: null,
    });

    return successResponse(cake, "Cake created successfully as draft", 201);
  } catch (error) {
    if (isDuplicateKey(error)) {
      return errorResponse("Another cake already uses this page address", 409, [
        { field: "slug", message: "Another cake already uses this page address. Choose a different one." },
      ]);
    }
    return handleApiError(error);
  }
}
