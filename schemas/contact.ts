
import { z } from "zod";

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(120, "Name is too long"),

  email: z
    .email("Enter a valid email address")
    .max(254, "Email address is too long"),

  phone: z
    .string()
    .trim()
    .max(30, "Phone number is too long")
    .optional()
    .default(""),

  subject: z
    .string()
    .trim()
    .min(3, "Subject must contain at least 3 characters")
    .max(160, "Subject is too long"),

  message: z
    .string()
    .trim()
    .min(10, "Message must contain at least 10 characters")
    .max(5000, "Message is too long"),
honeypot: z.string().max(500).optional().default(""),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;
