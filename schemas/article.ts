import { z } from "zod";
import {
  displayOrderSchema,
  imageSchema,
  slugSchema,
} from "@/schemas/common";

export const articleContentSchema = z.object({
  title: z.string().trim().min(1, "Article title is required").max(200),

  slug: slugSchema,

  excerpt: z.string().trim().min(1, "Excerpt is required").max(400),

  content: z.string().trim().min(1, "Article content is required").max(50000),

  category: z.string().trim().min(1, "Category is required").max(80),

  tags: z
    .array(z.string().trim().min(1).max(50))
    .max(30, "Maximum 30 tags allowed")
    .default([]),

  coverImage: imageSchema.nullable().default(null),

  coverCaption: z.string().trim().max(200).default(""),

  author: z.object({
    name: z.string().trim().min(1).max(120).default("Luna Baking Academy"),
    designation: z.string().trim().max(120).default(""),
  }).default({
    name: "Luna Baking Academy",
    designation: "",
  }),

  /** Date shown on the website; "" falls back to the last publish date. */
  publishDate: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))),
      "Use a valid date"
    )
    .default(""),

  /** Read time in minutes; null means it is estimated from the text. */
  readMinutes: z.number().int().min(1).max(240).nullable().default(null),

  isFeatured: z.boolean().default(false),

  displayOrder: displayOrderSchema,

  seo: z.object({
    title: z.string().trim().max(70).default(""),
    description: z.string().trim().max(160).default(""),
  }).default({
    title: "",
    description: "",
  }),
});

export type ArticleContentInput = z.infer<
  typeof articleContentSchema
>;
