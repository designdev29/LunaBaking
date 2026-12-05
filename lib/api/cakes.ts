import "server-only";

import { errorResponse } from "@/lib/api/response";
import { HOMEPAGE_CAKE_LIMIT, homepageLimitMessage } from "@/lib/cake-rules";
import Cake from "@/models/cake";
import CakeCategoryList from "@/models/cake-category-list";
import type { CakeContentInput } from "@/schemas/cake";

/** Names in the editable cake category list, in order. */
export async function cakeCategoryNames(): Promise<string[]> {
  const list = await CakeCategoryList.findOne({ singletonKey: "primary" }).select("categories").lean();
  return (list?.categories ?? []).map((category) => category.name);
}

/**
 * Names of other cakes already marked for the homepage, in the draft
 * (`showOnHomepage`) or the published copy (`publishedContent.showOnHomepage`).
 */
export async function homepageCakeNames(
  field: "showOnHomepage" | "publishedContent.showOnHomepage",
  excludeId?: string
): Promise<string[]> {
  const docs = await Cake.find({ [field]: true, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })
    .sort({ displayOrder: 1, createdAt: -1 })
    .select("name publishedContent.name")
    .lean();
  return docs.map((doc) =>
    field === "showOnHomepage" ? doc.name : (doc.publishedContent?.name ?? doc.name)
  );
}

/**
 * Checks a cake draft against the rest of the shop: unique page address,
 * a category from the list, and the homepage limit. Never changes other
 * cakes. Returns an error response, or null when the draft can be saved.
 */
export async function checkCakeDraft(data: CakeContentInput, excludeId?: string) {
  const others = excludeId ? { _id: { $ne: excludeId } } : {};

  const duplicate = await Cake.findOne({ slug: data.slug, ...others }).select("_id").lean();
  if (duplicate) {
    return errorResponse("Another cake already uses this page address", 409, [
      { field: "slug", message: "Another cake already uses this page address. Choose a different one." },
    ]);
  }

  if (data.category) {
    const names = await cakeCategoryNames();
    if (!names.includes(data.category)) {
      return errorResponse("Choose a category from the list", 422, [
        { field: "category", message: "This category is no longer in the list. Choose another one." },
      ]);
    }
  }

  if (data.showOnHomepage) {
    const chosen = await homepageCakeNames("showOnHomepage", excludeId);
    if (chosen.length >= HOMEPAGE_CAKE_LIMIT) {
      return errorResponse("The homepage cake section is full", 409, [
        { field: "showOnHomepage", message: homepageLimitMessage(chosen) },
      ]);
    }
  }

  return null;
}

/** Mongo duplicate-key error (unique slug index). */
export function isDuplicateKey(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}
