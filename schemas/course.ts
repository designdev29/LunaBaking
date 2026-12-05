
import { z } from "zod";

const courseImageSchema = z.object({
  url: z.string().url("Invalid image URL"),
  publicId: z.string().trim().min(1).max(500),
  alt: z.string().trim().max(200).default(""),
});

export const courseContentSchema = z.object({
  title: z.string().trim().min(1).max(160),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid course slug"),

  shortDescription: z.string().trim().min(1).max(300),
  description: z.string().trim().min(1).max(10000),

  coverImage: courseImageSchema.nullable().default(null),
  images: z.array(courseImageSchema).max(30).default([]),

  /** Optional: an empty duration is hidden on the website. */
  duration: z.string().trim().max(100).default(""),

  fee: z
    .object({
      amount: z.number().min(0),
      currency: z.literal("INR").default("INR"),
    })
    .nullable()
    .default(null),

  classFormat: z.literal("in-person").default("in-person"),

  /** Free text, e.g. "Starts 15 January". Empty = hidden on the website. */
  nextBatch: z.string().trim().max(100).default(""),
  /** true = "Certificate on completion" is shown on the course page. */
  certificateOnCompletion: z.boolean().default(false),

  whoCanJoin: z.array(z.string().trim().min(1).max(200)).max(30).default([]),

  learningOutcomes: z
    .array(z.string().trim().min(1).max(300))
    .max(50)
    .default([]),

  syllabus: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(200),
        description: z.string().trim().max(1000).default(""),
        topics: z.array(z.string().trim().min(1).max(200)).max(50).default([]),
        displayOrder: z.number().int().min(0).max(10000).default(0),
      })
    )
    .max(50)
    .default([]),

  isFeatured: z.boolean().default(false),
  displayOrder: z.number().int().min(0).max(10000).default(0),

  seo: z.object({
    title: z.string().trim().max(70).default(""),
    description: z.string().trim().max(160).default(""),
  }).default({
    title: "",
    description: "",
  }),
});

export type CourseContentInput = z.infer<typeof courseContentSchema>;
