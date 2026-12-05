
import { z } from "zod";

export const galleryContentSchema = z.object({
  title: z.string().trim().max(160).default(""),

  caption: z.string().trim().max(500).default(""),

  category: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Category is required")
    .max(80),

  image: z.object({
    url: z.string().url("Invalid image URL"),
    publicId: z.string().trim().min(1).max(500),
    alt: z.string().trim().min(1).max(200),
  }),

  isVisibleOnGallery: z.boolean().default(true),

  isVisibleOnHomepage: z.boolean().default(false),

  displayOrder: z.number().int().min(0).max(10000).default(0),
});

export type GalleryContentInput = z.infer<
  typeof galleryContentSchema
>;
