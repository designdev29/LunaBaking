import mongoose from "mongoose";
import { NextRequest } from "next/server";

import { homepageCakeNames } from "@/lib/api/cakes";
import { errorResponse, handleApiError, successResponse } from "@/lib/api/response";
import { requireAdmin } from "@/lib/auth-guard";
import { HOMEPAGE_CAKE_LIMIT, homepageLimitMessage } from "@/lib/cake-rules";
import { connectDB } from "@/lib/db";
import Cake, { type CakeSnapshot } from "@/models/cake";

type RouteContext = { params: Promise<{ id: string }> };

/** Copies the draft into publishedContent, which the website reads. */
export async function POST(_request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return errorResponse(auth.message, auth.status);

    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return errorResponse("Invalid cake ID", 400);

    await connectDB();
    const cake = await Cake.findById(id);
    if (!cake) return errorResponse("Cake not found", 404);

    const missing = [
      ...(!cake.name.trim() ? [{ field: "name", message: "Add the cake name." }] : []),
      ...(!cake.slug.trim() ? [{ field: "slug", message: "Add a page address." }] : []),
      ...(!cake.shortDescription.trim()
        ? [{ field: "shortDescription", message: "Add a short description." }]
        : []),
      ...(cake.images.length === 0
        ? [{ field: "images", message: "Add at least one photo before publishing." }]
        : []),
    ];
    if (missing.length > 0) {
      return errorResponse("Complete the cake before publishing", 422, missing);
    }

    // Another cake's live page may still use this address.
    const liveSlug = await Cake.findOne({ _id: { $ne: id }, "publishedContent.slug": cake.slug })
      .select("_id")
      .lean();
    if (liveSlug) {
      return errorResponse("Another published cake uses this page address", 409, [
        { field: "slug", message: "Another published cake still uses this page address. Choose a different one." },
      ]);
    }

    if (cake.showOnHomepage) {
      const live = await homepageCakeNames("publishedContent.showOnHomepage", id);
      if (live.length >= HOMEPAGE_CAKE_LIMIT) {
        return errorResponse("The homepage cake section is full", 409, [
          {
            field: "showOnHomepage",
            message: `${homepageLimitMessage(live)} Publish that change, then publish this cake.`,
          },
        ]);
      }
    }

    const publishedAt = new Date();
    const snapshot: CakeSnapshot = {
      name: cake.name,
      slug: cake.slug,
      category: cake.category ?? "",
      shortDescription: cake.shortDescription,
      description: cake.description ?? "",
      images: cake.images.map((image) => ({ url: image.url, publicId: image.publicId, alt: image.alt })),
      noteLeft: cake.noteLeft ?? "",
      noteRight: cake.noteRight ?? "",
      flavour: cake.flavour ?? "",
      size: cake.size ?? "",
      price: cake.price ?? "",
      isFeatured: cake.isFeatured,
      showOnHomepage: cake.showOnHomepage,
      publishedAt,
    };

    cake.publishedContent = snapshot;
    cake.status = "published";
    cake.publishedAt = publishedAt;
    await cake.save();

    return successResponse(
      { id: cake._id, status: cake.status, publishedAt: cake.publishedAt },
      "Cake published successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}

/** Unpublishes: the cake page and card leave the website; the draft is kept. */
export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) return errorResponse(auth.message, auth.status);

    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return errorResponse("Invalid cake ID", 400);

    await connectDB();
    const cake = await Cake.findByIdAndUpdate(
      id,
      { $set: { publishedContent: null, status: "draft", publishedAt: null } },
      { new: true }
    );
    if (!cake) return errorResponse("Cake not found", 404);

    return successResponse({ id: cake._id, status: cake.status }, "Cake unpublished successfully");
  } catch (error) {
    return handleApiError(error);
  }
}
