import { z } from "zod";

import { CAKE_CATEGORY_LIMIT, CAKE_PHOTO_LIMIT } from "@/lib/cake-rules";

const cakeImageSchema = z.object({
  url: z.string().url("Invalid image URL"),
  publicId: z.string().trim().min(1).max(500),
  alt: z.string().trim().max(200).default(""),
});

/**
 * Draft content of one cake (POST /api/admin/cakes, PUT /api/admin/cakes/[id]).
 * Position in the list (displayOrder) is changed only by the order route.
 */
export const cakeContentSchema = z.object({
  name: z.string().trim().min(1, "Add the cake name.").max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Add a page address.")
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only."),
  /** A name from the cake category list; empty = no category. */
  category: z.string().trim().max(60).default(""),
  /** Shown on the cake card. */
  shortDescription: z.string().trim().min(1, "Add a short description.").max(300),
  /** Shown on the cake page. Optional. */
  description: z.string().trim().max(5000).default(""),
  /** First photo = main image. */
  images: z
    .array(cakeImageSchema)
    .max(CAKE_PHOTO_LIMIT, `Add up to ${CAKE_PHOTO_LIMIT} photos.`)
    .default([]),
  /** Script notes beside the main photo; empty = hidden with its arrow. */
  noteLeft: z.string().trim().max(40).default(""),
  noteRight: z.string().trim().max(40).default(""),
  /** Empty = row hidden on the cake page. */
  flavour: z.string().trim().max(120).default(""),
  size: z.string().trim().max(120).default(""),
  /** As typed, e.g. "₹1,200 per kg". Empty = "Price on enquiry". */
  price: z.string().trim().max(80).default(""),
  isFeatured: z.boolean().default(false),
  showOnHomepage: z.boolean().default(false),
});

export type CakeContentInput = z.infer<typeof cakeContentSchema>;

/** New order of every cake (PUT /api/admin/cakes/order). */
export const cakeOrderSchema = z.object({
  ids: z
    .array(z.string().regex(/^[a-f\d]{24}$/i, "Invalid cake ID"))
    .max(1000)
    .refine((ids) => new Set(ids).size === ids.length, "Each cake can appear once."),
});

/** The editable category list (PUT /api/admin/cake-categories). */
export const cakeCategoriesSchema = z.object({
  categories: z
    .array(
      z.object({
        /** Present for a category that already exists (rename / keep). */
        id: z
          .string()
          .regex(/^[a-f\d]{24}$/i, "Invalid category ID")
          .optional(),
        name: z.string().trim().min(1, "Category names can't be empty.").max(60),
      })
    )
    .max(CAKE_CATEGORY_LIMIT, `Add up to ${CAKE_CATEGORY_LIMIT} categories.`)
    .refine(
      (list) => new Set(list.map((item) => item.name.toLowerCase())).size === list.length,
      "Each category name can be used once."
    ),
});

export type CakeCategoriesInput = z.infer<typeof cakeCategoriesSchema>;
