import { NextRequest } from "next/server";

import { errorResponse, handleApiError, successResponse } from "@/lib/api/response";
import { validateRequestBody } from "@/lib/api/validate";
import { requireAdmin } from "@/lib/auth-guard";
import { connectDB } from "@/lib/db";
import Cake from "@/models/cake";
import { cakeOrderSchema } from "@/schemas/cake";

/**
 * Saves the order of every cake (displayOrder 0…n-1). The website sorts by
 * the same field, so the new order shows straight away; drafts and
 * published copies are not otherwise touched.
 */
export async function PUT(request: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return errorResponse(auth.message, auth.status);

    await connectDB();
    const validation = await validateRequestBody(request, cakeOrderSchema, 64 * 1024);
    if (!validation.success) return validation.response;

    const { ids } = validation.data;
    const existing = await Cake.find({}).select("_id").lean();
    const known = new Set(existing.map((doc) => String(doc._id)));
    if (ids.length !== known.size || ids.some((id) => !known.has(id))) {
      return errorResponse("The cake list has changed. Reload the page and try again.", 409);
    }

    await Cake.bulkWrite(
      ids.map((id, index) => ({
        updateOne: { filter: { _id: id }, update: { $set: { displayOrder: Math.min(index, 10000) } } },
      })),
      { timestamps: false }
    );

    return successResponse({ ids }, "Cake order saved");
  } catch (error) {
    return handleApiError(error);
  }
}
