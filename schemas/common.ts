
import { z } from "zod";

export const contentStatusSchema = z.enum([
  "draft",
  "published",
]);

export const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid document ID");

export const slugSchema = z
  .string()
  .trim()
  .min(1, "Slug is required")
  .max(160, "Slug is too long")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers and hyphens"
  );

export const displayOrderSchema = z
  .number()
  .int()
  .min(0)
  .max(10000)
  .default(0);

export const imageSchema = z.object({
  url: z.string().url("Invalid image URL"),
  publicId: z.string().trim().min(1),
  alt: z.string().trim().max(200).default(""),
});

export type ContentStatus = z.infer<
  typeof contentStatusSchema
>;

export type ImageData = z.infer<typeof imageSchema>;
