
import { z } from "zod";

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const IMAGE_FOLDERS = [
  "homepage",
  "about",
  "courses",
  "gallery",
  "testimonials",
  "articles",
  "cakes",
] as const;

export const imageUploadSchema = z.object({
  file: z
    .file()
    .min(1, "Image file cannot be empty")
    .max(MAX_IMAGE_SIZE, "Image size must not exceed 5 MB")
   .mime([...ALLOWED_IMAGE_TYPES], "Only JPEG, PNG and WebP images are allowed"),
   
  folder: z.enum(IMAGE_FOLDERS, {
    error: "Invalid image upload folder",
  }),
});

export type ImageUploadInput = z.infer<
  typeof imageUploadSchema
>;

export const imageDeleteSchema = z.object({
  publicId: z
    .string()
    .trim()
    .min(1, "Image public ID is required")
    .max(500, "Image public ID is too long")
    .regex(
      /^luna-baking-academy\/[a-zA-Z0-9_/-]+$/,
      "Invalid academy image public ID"
    ),
});

export type ImageDeleteInput = z.infer<
  typeof imageDeleteSchema
>;
