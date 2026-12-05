
import { z } from "zod";

export const testimonialContentSchema = z.object({
  studentName: z
    .string()
    .trim()
    .min(1, "Student name is required")
    .max(120),

  courseName: z
    .string()
    .trim()
    .max(160)
    .default(""),

  review: z
    .string()
    .trim()
    .min(1, "Review is required")
    .max(2000),

  rating: z
    .number()
    .int("Rating must be a whole number")
    .min(1, "Rating must be at least 1")
    .max(5, "Rating cannot exceed 5")
    .default(5),

  studentImage: z
    .object({
      url: z.string().url("Invalid student image URL"),
      publicId: z.string().trim().min(1).max(500),
      alt: z.string().trim().max(200).default(""),
    })
    .nullable()
    .default(null),

  isFeatured: z.boolean().default(false),

  displayOrder: z
    .number()
    .int()
    .min(0)
    .max(10000)
    .default(0),
});

export type TestimonialContentInput = z.infer<
  typeof testimonialContentSchema
>;
