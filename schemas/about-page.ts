
import { z } from "zod";

const aboutImageSchema = z
  .object({
    url: z.string().url("Invalid image URL"),
    publicId: z.string().trim().min(1).max(500),
    alt: z.string().trim().max(200).default(""),
  })
  .nullable();

export const aboutPageContentSchema = z.object({
  introduction: z.object({
    heading: z.string().trim().max(200).default(""),
    description: z.string().trim().max(3000).default(""),
    image: aboutImageSchema.default(null),
  }),

  story: z.object({
    heading: z.string().trim().max(200).default(""),
    paragraphs: z.array(
      z.string().trim().max(3000)
    ).max(20).default([]),
    image: aboutImageSchema.default(null),
  }),

  instructor: z.object({
    name: z.string().trim().max(120).default(""),
    designation: z.string().trim().max(120).default(""),
    qualification: z.string().trim().max(300).default(""),
    experience: z.string().trim().max(300).default(""),
    biography: z.string().trim().max(3000).default(""),
    image: aboutImageSchema.default(null),
  }),

  highlights: z.array(
    z.object({
      title: z.string().trim().min(1).max(120),
      description: z.string().trim().max(500).default(""),
      displayOrder: z.number().int().min(0).max(10000).default(0),
    })
  ).max(30).default([]),

  seo: z.object({
    title: z.string().trim().max(70).default("About Luna Baking Academy"),
    description: z.string().trim().max(160).default(""),
  }),
});

export type AboutPageContentInput = z.infer<
  typeof aboutPageContentSchema
>;
