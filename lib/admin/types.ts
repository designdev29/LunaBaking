/**
 * Plain, serialisable shapes passed from the admin server loaders to the
 * client editors. Content fields come straight from the existing Zod
 * schemas, so the editors always send exactly what the API validates.
 */

import type { ArticleContentInput } from "@/schemas/article";
import type { CakeContentInput } from "@/schemas/cake";
import type { CourseContentInput } from "@/schemas/course";
import type { FaqPageContentInput } from "@/schemas/faq-page";
import type { GalleryContentInput } from "@/schemas/gallery";
import type { SiteSettingsContentInput } from "@/schemas/site-settings";
import type { TestimonialContentInput } from "@/schemas/testimonial";

export type ImageValue = { url: string; publicId: string; alt: string };

/**
 * Draft/publish state shared by every model.
 * - `isLive`: a published snapshot exists (publishedContent !== null).
 * - `hasDraftChanges`: the draft was saved after the last publish.
 */
export type Publication = {
  isLive: boolean;
  hasDraftChanges: boolean;
  publishedAt: string | null;
  updatedAt: string | null;
};


/**
 * `prefilled` lists contact fields that are empty in the database and were
 * filled with the details the website shows today (lib/config.ts), so the
 * admin sees and can save them.
 */
export type SiteSettingsRecord = SiteSettingsContentInput &
  Publication & { prefilled: ("phone" | "whatsapp" | "academyName" | "address")[] };

export type CourseContent = CourseContentInput;
/** `createdAt`: when the course was added (ISO), shown in the editor. */
export type CourseRecord = CourseContent & Publication & { id: string; createdAt: string | null };

export type CakeContent = CakeContentInput;
/** `displayOrder` is the list position, changed only by the order route. */
export type CakeRecord = CakeContent & Publication & { id: string; displayOrder: number };
export type CakeCategory = { id: string; name: string };

export type GalleryContent = GalleryContentInput;
export type GalleryRecord = GalleryContent & Publication & { id: string };

export type TestimonialContent = TestimonialContentInput;
export type TestimonialRecord = TestimonialContent &
  Publication & { id: string };

export type ArticleContent = ArticleContentInput;
export type ArticleRecord = ArticleContent & Publication & { id: string };

/**
 * General FAQs. `isSaved` is false while nothing is stored yet: the groups
 * then hold the questions the FAQ page currently shows.
 */
export type FaqRecord = FaqPageContentInput & Publication & { isSaved: boolean };
