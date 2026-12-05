
import { z } from "zod";

const optionalUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => value === "" || z.url().safeParse(value).success,
    "Enter a valid URL"
  );

export const siteSettingsContentSchema = z.object({
  contact: z.object({
    email: z
      .string()
      .trim()
      .max(254)
      .refine(
        (value) => value === "" || z.email().safeParse(value).success,
        "Enter a valid email address"
      ),
    phone: z.string().trim().max(30),
    whatsapp: z.string().trim().max(30),
    address: z.string().trim().max(1000),
    // Optional (default "") so drafts saved before these fields existed stay valid.
    academyName: z.string().trim().max(120).default(""),
    openingHours: z.string().trim().max(500).default(""),
    googleMapsUrl: z
      .string()
      .trim()
      .max(2000)
      .refine(
        (value) => value === "" || z.url().safeParse(value).success,
        "Enter a valid Google Maps URL"
      ),
  }),

  socialLinks: z.object({
    instagram: optionalUrlSchema,
    facebook: optionalUrlSchema,
    youtube: optionalUrlSchema,
  }),

  footer: z.object({
    description: z.string().trim().max(1000),
    copyrightText: z.string().trim().max(200),
  }),

  seo: z.object({
    siteTitle: z.string().trim().min(1, "Site title is required").max(70),
    siteDescription: z.string().trim().max(160),
  }),
});

export type SiteSettingsContentInput = z.infer<
  typeof siteSettingsContentSchema
>;
