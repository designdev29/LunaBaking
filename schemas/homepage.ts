
import { z } from "zod";

const homepageImageSchema = z
  .object({
    url: z.string().url("Invalid image URL"),
    publicId: z.string().trim().min(1).max(500),
    alt: z.string().trim().max(200).default(""),
  })
  .nullable();

const homepageButtonSchema = z.object({
  label: z.string().trim().min(1).max(80),
  href: z.string().trim().min(1).max(500),
});

export const homepageSectionSchema = z.object({
  key: z.enum([
    "hero",
    "introduction",
    "benefits",
    "featuredCourses",
    "gallery",
    "testimonials",
    "callToAction",
  ]),

  heading: z.string().trim().max(200).default(""),
  subheading: z.string().trim().max(250).default(""),
  description: z.string().trim().max(3000).default(""),

  isVisible: z.boolean().default(true),

  displayOrder: z.number().int().min(0).max(10000).default(0),

  image: homepageImageSchema.default(null),

  buttons: z.array(homepageButtonSchema).max(5).default([]),

  itemsToShow: z.number().int().min(1).max(20).optional(),
});

export const homepageContentSchema = z.object({
  sections: z
    .array(homepageSectionSchema)
    .min(1)
    .max(7)
    .superRefine((sections, context) => {
      const keys = sections.map((section) => section.key);

      if (new Set(keys).size !== keys.length) {
        context.addIssue({
          code: "custom",
          message: "Homepage section keys must be unique",
        });
      }
    }),

  seo: z.object({
    title: z.string().trim().max(70).default("Luna Baking Academy"),
    description: z.string().trim().max(160).default(""),
  }),
});

export type HomepageContentInput = z.infer<
  typeof homepageContentSchema
>;
