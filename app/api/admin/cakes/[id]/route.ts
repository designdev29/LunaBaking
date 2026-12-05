import mongoose from "mongoose";
import { NextRequest } from "next/server";

import { checkCakeDraft, isDuplicateKey } from "@/lib/api/cakes";
import { errorResponse, handleApiError, successResponse } from "@/lib/api/response";
import { validateRequestBody } from "@/lib/api/validate";
import { requireAdmin } from "@/lib/auth-guard";
import { connectDB } from "@/lib/db";
import Cake from "@/models/cake";
import { cakeContentSchema } from "@/schemas/cake";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return errorResponse(auth.message, auth.status);

    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return errorResponse("Invalid cake ID", 400);

    await connectDB();
    const cake = await Cake.findById(id).lean();
    if (!cake) return errorResponse("Cake not found", 404);
    return successResponse(cake, "Cake retrieved successfully");
  } catch (error) {
    return handleApiError(error);
  }
}

/** Saves the draft. The website keeps the published copy until it is published again. */
export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return errorResponse(auth.message, auth.status);

    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return errorResponse("Invalid cake ID", 400);

    await connectDB();
    const validation = await validateRequestBody(request, cakeContentSchema, 64 * 1024);
    if (!validation.success) return validation.response;

    const existing = await Cake.findById(id).select("_id").lean();
    if (!existing) return errorResponse("Cake not found", 404);

    const problem = await checkCakeDraft(validation.data, id);
    if (problem) return problem;

    const cake = await Cake.findByIdAndUpdate(
      id,
      { $set: { ...validation.data, status: "draft" } },
      { new: true, runValidators: true }
    );
    if (!cake) return errorResponse("Cake not found", 404);

    return successResponse(cake, "Cake draft updated successfully");
  } catch (error) {
    if (isDuplicateKey(error)) {
      return errorResponse("Another cake already uses this page address", 409, [
        { field: "slug", message: "Another cake already uses this page address. Choose a different one." },
      ]);
    }
    return handleApiError(error);
  }
}

/** Removes the cake and its public page. The client then deletes its photos. */
export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return errorResponse(auth.message, auth.status);

    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return errorResponse("Invalid cake ID", 400);

    await connectDB();
    const cake = await Cake.findByIdAndDelete(id);
    if (!cake) return errorResponse("Cake not found", 404);

    return successResponse({ id: cake._id }, "Cake deleted successfully");
  } catch (error) {
    return handleApiError(error);
  }
}
