import { adminApi } from "@/lib/admin/api-client";
import type { TestimonialContent, TestimonialRecord } from "@/lib/admin/types";

/**
 * INTEGRATION PENDING — creating testimonials.
 *
 * app/api/admin/testimonials/route.ts currently only has an unauthenticated
 * GET that returns published testimonials; there is no POST, so new
 * testimonials can't be saved yet. Editing, publishing and removing work
 * through app/api/admin/testimonials/[id]/*.
 *
 * Once a POST /api/admin/testimonials route exists (validated with
 * testimonialContentSchema, returning the created document like
 * POST /api/admin/courses does), set this to true; `createTestimonial`
 * below already sends the right request.
 */
export const CAN_CREATE_TESTIMONIALS = true;

export async function createTestimonial(content: TestimonialContent): Promise<string> {
  if (!CAN_CREATE_TESTIMONIALS) {
    throw new Error("Saving new testimonials isn't available yet.");
  }
  const created = await adminApi.post<{ _id: string }>("/api/admin/testimonials", content);
  return String(created._id);
}

export type TestimonialForm = TestimonialContent;

export function toTestimonialForm(
  record: TestimonialRecord | null,
  nextDisplayOrder: number
): TestimonialForm {
  if (!record) {
    return {
      studentName: "",
      courseName: "",
      review: "",
      rating: 5,
      studentImage: null,
      isFeatured: false,
      displayOrder: nextDisplayOrder,
    };
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, isLive, hasDraftChanges, publishedAt, updatedAt, ...content } = record;
  return content;
}

export function testimonialFormToPayload(form: TestimonialForm): TestimonialContent {
  const studentName = form.studentName.trim();
  return {
    ...form,
    studentName,
    courseName: form.courseName.trim(),
    review: form.review.trim(),
    studentImage: form.studentImage
      ? { ...form.studentImage, alt: form.studentImage.alt || `Photo shared by ${studentName}` }
      : null,
  };
}

export function validateTestimonialForm(form: TestimonialForm): Record<string, string> {
  const problems: Record<string, string> = {};
  if (!form.studentName.trim()) problems.studentName = "Add the student's name.";
  if (!form.review.trim()) problems.review = "Add the testimonial text.";
  return problems;
}
