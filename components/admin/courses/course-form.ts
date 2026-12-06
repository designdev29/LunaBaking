import { SLUG_PATTERN } from "@/lib/admin/slug";
import type { CourseContent, CourseRecord, ImageValue } from "@/lib/admin/types";

/** Course editor values. Fields not shown in the design are carried through. */
export type CourseForm = {
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  /** One "who can join" line per row. */
  whoCanJoin: string;
  learningOutcomes: string[];
  duration: string;
  /** Fee in rupees as typed; empty = not shown. */
  fee: string;
  /** e.g. "Starts 15 January"; empty = not shown. */
  nextBatch: string;
  certificateOnCompletion: boolean;
  /** First photo = coverImage, the rest = images. */
  photos: ImageValue[];
  preserved: Pick<CourseContent, "syllabus" | "isFeatured" | "displayOrder" | "seo">;
};

export function toCourseForm(course: CourseRecord | null, nextDisplayOrder: number): CourseForm {
  if (!course) {
    return {
      title: "",
      slug: "",
      shortDescription: "",
      description: "",
      whoCanJoin: "",
      learningOutcomes: [""],
      duration: "",
      fee: "",
      nextBatch: "",
      certificateOnCompletion: false,
      photos: [],
      preserved: {
        syllabus: [],
        isFeatured: false,
        displayOrder: nextDisplayOrder,
        seo: { title: "", description: "" },
      },
    };
  }
  return {
    title: course.title,
    slug: course.slug,
    shortDescription: course.shortDescription,
    description: course.description,
    whoCanJoin: course.whoCanJoin.join("\n"),
    learningOutcomes: course.learningOutcomes.length > 0 ? course.learningOutcomes : [""],
    duration: course.duration,
    fee: course.fee ? String(course.fee.amount) : "",
    nextBatch: course.nextBatch,
    certificateOnCompletion: course.certificateOnCompletion,
    photos: [...(course.coverImage ? [course.coverImage] : []), ...course.images],
    preserved: {
      syllabus: course.syllabus,
      isFeatured: course.isFeatured,
      displayOrder: course.displayOrder,
      seo: course.seo,
    },
  };
}

function parseFee(fee: string): number | null {
  const cleaned = fee.replace(/[₹,\s]/g, "");
  if (cleaned === "") return null;
  const amount = Number(cleaned);
  return Number.isFinite(amount) && amount >= 0 ? amount : NaN;
}

export function courseFormToPayload(form: CourseForm): CourseContent {
  const [cover = null, ...rest] = form.photos;
  const fee = parseFee(form.fee);
  return {
    title: form.title.trim(),
    slug: form.slug.trim(),
    shortDescription: form.shortDescription.trim(),
    description: form.description.trim(),
    coverImage: cover,
    images: rest,
    duration: form.duration.trim(),
    fee: fee === null || Number.isNaN(fee) ? null : { amount: fee, currency: "INR" },
    classFormat: "in-person",
    nextBatch: form.nextBatch.trim(),
    certificateOnCompletion: form.certificateOnCompletion,
    whoCanJoin: form.whoCanJoin
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    learningOutcomes: form.learningOutcomes.map((point) => point.trim()).filter(Boolean),
    ...form.preserved,
  };
}

/** Same rules as courseContentSchema, checked before sending. */
export function validateCourseForm(form: CourseForm): Record<string, string> {
  const problems: Record<string, string> = {};
  if (!form.title.trim()) problems.title = "Add a course title.";
  if (!form.slug.trim()) problems.slug = "Add a page address.";
  else if (!SLUG_PATTERN.test(form.slug.trim()))
    problems.slug = "Use lowercase letters, numbers and hyphens only.";
  if (!form.shortDescription.trim()) problems.shortDescription = "Add a short description.";
  if (!form.description.trim()) problems.description = "Add the full course description.";
  if (Number.isNaN(parseFee(form.fee))) problems["fee.amount"] = "Enter the fee as a number, e.g. 3500.";
  return problems;
}

/**
 * Publishing also needs a main photo: the course document asks for a genuine
 * photo of the class before a course goes live. Drafts can be saved without one.
 */
export function validateCoursePublish(form: CourseForm): Record<string, string> {
  return form.photos.length === 0
    ? { photos: "Add a main photo (a real photo from this class) before publishing." }
    : {};
}

/** Plain course content (no id / publication flags) for a PUT. */
export function courseRecordToPayload(course: CourseRecord): CourseContent {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, isLive, hasDraftChanges, publishedAt, updatedAt, createdAt, ...content } = course;
  return content;
}

export function photoCount(course: Pick<CourseRecord, "coverImage" | "images">): number {
  return (course.coverImage ? 1 : 0) + course.images.length;
}
