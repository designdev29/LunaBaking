import { NextRequest } from "next/server";

import { errorResponse, handleApiError, successResponse } from "@/lib/api/response";
import { validateRequestBody } from "@/lib/api/validate";
import { requireAdmin } from "@/lib/auth-guard";
import { connectDB } from "@/lib/db";
import Cake from "@/models/cake";
import CakeCategoryList from "@/models/cake-category-list";
import { cakeCategoriesSchema } from "@/schemas/cake";

const toList = (categories: { _id: unknown; name: string }[]) =>
  categories.map((category) => ({ id: String(category._id), name: category.name }));

export async function GET() {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return errorResponse(auth.message, auth.status);

    await connectDB();
    const list = await CakeCategoryList.findOne({ singletonKey: "primary" }).lean();
    return successResponse(toList(list?.categories ?? []), "Cake categories retrieved successfully");
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Replaces the category list (add, rename, reorder, remove). A renamed
 * category is renamed on every cake, draft and published copy alike. A
 * category that a cake still uses can't be removed.
 */
export async function PUT(request: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return errorResponse(auth.message, auth.status);

    await connectDB();
    const validation = await validateRequestBody(request, cakeCategoriesSchema, 32 * 1024);
    if (!validation.success) return validation.response;

    const submitted = validation.data.categories;
    const current = await CakeCategoryList.findOne({ singletonKey: "primary" }).lean();
    const before = new Map((current?.categories ?? []).map((c) => [String(c._id), c.name]));

    if (submitted.some((category) => category.id && !before.has(category.id))) {
      return errorResponse("The category list has changed. Reload the page and try again.", 409);
    }

    // Removed categories must not be in use by any cake.
    const keptIds = new Set(submitted.flatMap((category) => (category.id ? [category.id] : [])));
    const removed = [...before].filter(([id]) => !keptIds.has(id)).map(([, name]) => name);
    if (removed.length > 0) {
      const inUse = await Cake.find({
        $or: [{ category: { $in: removed } }, { "publishedContent.category": { $in: removed } }],
      })
        .select("name category publishedContent.category")
        .lean();
      if (inUse.length > 0) {
        const names = removed.filter((name) =>
          inUse.some((cake) => cake.category === name || cake.publishedContent?.category === name)
        );
        return errorResponse(
          `${names.map((name) => `“${name}”`).join(", ")} ${names.length === 1 ? "is" : "are"} still used by ${inUse
            .map((cake) => cake.name)
            .join(", ")}. Choose another category for ${inUse.length === 1 ? "that cake" : "those cakes"} first.`,
          409
        );
      }
    }

    // Renames, in two steps so names can be swapped safely.
    const renames = submitted.flatMap((category) => {
      const old = category.id ? before.get(category.id) : undefined;
      return old !== undefined && old !== category.name ? [{ id: category.id!, from: old, to: category.name }] : [];
    });
    const parked = (id: string) => `\u0000renaming:${id}`;
    for (const step of [
      renames.map((r) => ({ from: r.from, to: parked(r.id) })),
      renames.map((r) => ({ from: parked(r.id), to: r.to })),
    ]) {
      for (const { from, to } of step) {
        await Cake.updateMany({ category: from }, { $set: { category: to } }, { timestamps: false });
        await Cake.updateMany(
          { "publishedContent.category": from },
          { $set: { "publishedContent.category": to } },
          { timestamps: false }
        );
      }
    }

    const saved = await CakeCategoryList.findOneAndUpdate(
      { singletonKey: "primary" },
      {
        $set: {
          categories: submitted.map((category) => ({
            ...(category.id ? { _id: category.id } : {}),
            name: category.name,
          })),
        },
        $setOnInsert: { singletonKey: "primary" },
      },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return successResponse(toList(saved?.categories ?? []), "Cake categories saved");
  } catch (error) {
    return handleApiError(error);
  }
}
