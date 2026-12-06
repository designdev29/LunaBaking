import "server-only";

import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";

import { connectDB } from "@/lib/db";
import Article from "@/models/article";
import Course from "@/models/course";
import FaqPage from "@/models/faq-page";
import GalleryItem from "@/models/gallery-item";
import SiteSettings from "@/models/site-settings";
import Testimonial from "@/models/testimonial";

import {
  defaultSiteContact,
  mapsEmbedFor,
  toE164,
  toWhatsappNumber,
} from "./contact";
import { articleDate } from "./text";
import { faqGroupsFrom, type FaqGroupContent } from "@/lib/faq";
import type {
  Loaded,
  PublicArticle,
  PublicCourse,
  PublicGalleryItem,
  PublicImage,
  PublicTestimonial,
  SiteContact,
} from "./types";

/*
 * Read-only loaders for the public website. Each one reads only the
 * `publishedContent` snapshot, with the same filters as the matching public
 * GET handler in app/api (homepage, about, courses, courses/[slug], gallery,
 * gallery/homepage, articles, articles/[slug], site-settings). Server
 * Components query the models directly instead of calling those routes over
 * HTTP; draft fields are never selected.
 *
 * `connection()` makes every read happen at request time, so content an
 * admin publishes shows up on the next page load.
 */

async function db() {
  await connection();
  await connectDB();
}

/** Runs a loader and turns a failure into a value the page can render. */
export async function attempt<T>(label: string, load: () => Promise<T>): Promise<Loaded<T>> {
  try {
    return { ok: true, data: await load() };
  } catch (error) {
    unstable_rethrow(error); // keep notFound() and prerender signals working
    console.error(`Public ${label} load failed:`, error);
    return { ok: false };
  }
}

/* ------------------------------------------------------------------ */
/* Field helpers for lean documents                                    */
/* ------------------------------------------------------------------ */

type Doc = Record<string, unknown>;

const str = (value: unknown, fallback = ""): string =>
  typeof value === "string" ? value : fallback;
const num = (value: unknown, fallback = 0): number =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;
const bool = (value: unknown, fallback = false): boolean =>
  typeof value === "boolean" ? value : fallback;
const strings = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string" && item.trim() !== "")
    : [];
const obj = (value: unknown): Doc =>
  value && typeof value === "object" ? (value as Doc) : {};
const docs = (value: unknown): Doc[] => (Array.isArray(value) ? value.map(obj) : []);
const iso = (value: unknown): string | null =>
  value instanceof Date ? value.toISOString() : typeof value === "string" ? value : null;

function image(value: unknown): PublicImage | null {
  const record = obj(value);
  const url = str(record.url);
  return url ? { url, alt: str(record.alt) } : null;
}

function images(value: unknown): PublicImage[] {
  return Array.isArray(value)
    ? value.map(image).filter((item): item is PublicImage => item !== null)
    : [];
}

const seoOf = (value: unknown) => {
  const seo = obj(value);
  return { title: str(seo.title), description: str(seo.description) };
};

/** `publishedContent` of each lean document that has one. */
function snapshots(list: unknown[]): { id: string; content: Doc }[] {
  return (list as Doc[])
    .filter((doc) => doc.publishedContent)
    .map((doc) => ({ id: String(doc._id), content: obj(doc.publishedContent) }));
}

/* ------------------------------------------------------------------ */
/* Site settings                                                       */
/* ------------------------------------------------------------------ */

/**
 * Published contact details with the design-reference defaults filling any
 * field that has not been published yet. Never throws: the header and
 * footer fall back to the defaults when the database is unavailable.
 */
export const getSiteContact = cache(async (): Promise<SiteContact> => {
  const defaults = defaultSiteContact();
  const result = await attempt("site settings", async () => {
    await db();
    const doc = (await SiteSettings.findOne({
      singletonKey: "primary",
      publishedContent: { $ne: null },
    })
      .select("publishedContent")
      .lean()) as unknown as Doc | null;
    return doc ? obj(doc.publishedContent) : null;
  });
  if (!result.ok || !result.data) return defaults;

  const published = result.data;
  const contact = obj(published.contact);
  const social = obj(published.socialLinks);
  const footer = obj(published.footer);
  const seo = obj(published.seo);

  const lines = (value: unknown) =>
    str(value).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const phone = str(contact.phone).trim();
  // "Leave the same as the phone number if it's one line": an empty
  // WhatsApp number uses the phone number.
  const whatsapp = str(contact.whatsapp).trim() || phone;
  const address = str(contact.address).trim();
  const addressLines = address ? lines(address) : defaults.addressLines;
  const mapsLink = str(contact.googleMapsUrl).trim();

  return {
    phoneDisplay: phone || defaults.phoneDisplay,
    phoneHref: phone ? `tel:${toE164(phone)}` : defaults.phoneHref,
    whatsappNumber: whatsapp ? toWhatsappNumber(whatsapp) : defaults.whatsappNumber,
    email: str(contact.email).trim(),
    academyName: str(contact.academyName).trim() || defaults.academyName,
    addressLines,
    openingHours: lines(contact.openingHours),
    mapsUrl: mapsLink || defaults.mapsUrl,
    // The map appears once a Google Maps link is saved. The settings store a
    // share link, which cannot be embedded, so the map follows the address.
    mapsEmbedUrl: mapsLink ? mapsEmbedFor(addressLines.join(", ")) : null,
    social: (
      [
        ["Instagram", str(social.instagram).trim()],
        ["Facebook", str(social.facebook).trim()],
        ["YouTube", str(social.youtube).trim()],
      ] as const
    )
      .filter(([, href]) => href !== "")
      .map(([label, href]) => ({ label, href })),
    footerDescription: str(footer.description).trim() || defaults.footerDescription,
    copyrightText: str(footer.copyrightText).trim(),
    seo: {
      siteTitle: str(seo.siteTitle).trim() || defaults.seo.siteTitle,
      siteDescription: str(seo.siteDescription).trim() || defaults.seo.siteDescription,
    },
  };
});

/* ------------------------------------------------------------------ */
/* Courses                                                             */
/* ------------------------------------------------------------------ */

/** A course document (draft fields or a publishedContent snapshot) as the website shows it. */
export function toCourse(content: Doc): PublicCourse {
  const fee = obj(content.fee);
  return {
    title: str(content.title),
    slug: str(content.slug),
    shortDescription: str(content.shortDescription),
    description: str(content.description),
    coverImage: image(content.coverImage),
    images: images(content.images),
    duration: str(content.duration),
    fee:
      content.fee && typeof fee.amount === "number"
        ? { amount: fee.amount, currency: str(fee.currency, "INR") }
        : null,
    nextBatch: str(content.nextBatch),
    certificateOnCompletion: bool(content.certificateOnCompletion),
    whoCanJoin: strings(content.whoCanJoin),
    learningOutcomes: strings(content.learningOutcomes),
    syllabus: docs(content.syllabus)
      .sort((a, b) => num(a.displayOrder) - num(b.displayOrder))
      .map((module) => ({
        title: str(module.title),
        description: str(module.description),
        topics: strings(module.topics),
      })),
    isFeatured: bool(content.isFeatured),
    displayOrder: num(content.displayOrder),
    seo: seoOf(content.seo),
  };
}

/** Published courses in display order (GET /api/courses). */
export const getPublishedCourses = cache(async (): Promise<PublicCourse[]> => {
  await db();
  const list = await Course.find({ publishedContent: { $ne: null } })
    .select("publishedContent")
    .lean();
  return snapshots(list)
    .map(({ content }) => toCourse(content))
    .filter((course) => course.slug)
    .sort((a, b) => a.displayOrder - b.displayOrder);
});

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** One published course by slug (GET /api/courses/[slug]). */
export const getPublishedCourse = cache(async (slug: string): Promise<PublicCourse | null> => {
  if (!SLUG.test(slug)) return null;
  await db();
  const doc = (await Course.findOne({
    "publishedContent.slug": slug,
    publishedContent: { $ne: null },
  })
    .select("publishedContent")
    .lean()) as unknown as Doc | null;
  return doc?.publishedContent ? toCourse(obj(doc.publishedContent)) : null;
});

/* ------------------------------------------------------------------ */
/* Gallery                                                             */
/* ------------------------------------------------------------------ */

function toGalleryItem(id: string, content: Doc): PublicGalleryItem | null {
  const picture = image(content.image);
  if (!picture) return null;
  return {
    id,
    title: str(content.title),
    caption: str(content.caption),
    category: str(content.category),
    image: picture,
    isVisibleOnGallery: bool(content.isVisibleOnGallery, true),
    isVisibleOnHomepage: bool(content.isVisibleOnHomepage),
    displayOrder: num(content.displayOrder),
  };
}

async function galleryWhere(filter: Record<string, unknown>): Promise<PublicGalleryItem[]> {
  await db();
  const list = await GalleryItem.find({ ...filter, publishedContent: { $ne: null } })
    .select("publishedContent")
    .lean();
  return snapshots(list)
    .map(({ id, content }) => toGalleryItem(id, content))
    .filter((item): item is PublicGalleryItem => item !== null)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

/** Photos shown on the Gallery page (GET /api/gallery). */
export const getGalleryItems = cache(() =>
  galleryWhere({ "publishedContent.isVisibleOnGallery": true })
);

/** Photos chosen for the homepage gallery (GET /api/gallery/homepage). */
export const getHomepageGalleryItems = cache(() =>
  galleryWhere({ "publishedContent.isVisibleOnHomepage": true })
);

/* ------------------------------------------------------------------ */
/* Articles                                                            */
/* ------------------------------------------------------------------ */

function toArticle(content: Doc): PublicArticle {
  const author = obj(content.author);
  return {
    title: str(content.title),
    slug: str(content.slug),
    excerpt: str(content.excerpt),
    content: str(content.content),
    category: str(content.category),
    tags: strings(content.tags),
    coverImage: image(content.coverImage),
    coverCaption: str(content.coverCaption),
    author: {
      name: str(author.name).trim() || "Luna Baking Academy",
      designation: str(author.designation),
    },
    publishDate: str(content.publishDate),
    readMinutes: typeof content.readMinutes === "number" ? content.readMinutes : null,
    isFeatured: bool(content.isFeatured),
    displayOrder: num(content.displayOrder),
    seo: seoOf(content.seo),
    publishedAt: iso(content.publishedAt),
  };
}

/**
 * Published articles (GET /api/articles): display order first, then the
 * newest first, since most articles keep the default order of 0.
 */
export const getPublishedArticles = cache(async (): Promise<PublicArticle[]> => {
  await db();
  const list = await Article.find({ publishedContent: { $ne: null } })
    .select("publishedContent")
    .lean();
  return snapshots(list)
    .map(({ content }) => toArticle(content))
    .filter((article) => article.slug)
    .sort(
      (a, b) =>
        a.displayOrder - b.displayOrder ||
        (articleDate(b) ?? "").localeCompare(articleDate(a) ?? "")
    );
});

/** One published article by slug (GET /api/articles/[slug]). */
export const getPublishedArticle = cache(async (slug: string): Promise<PublicArticle | null> => {
  if (!SLUG.test(slug)) return null;
  await db();
  const doc = (await Article.findOne({
    "publishedContent.slug": slug,
    publishedContent: { $ne: null },
  })
    .select("publishedContent")
    .lean()) as unknown as Doc | null;
  return doc?.publishedContent ? toArticle(obj(doc.publishedContent)) : null;
});

/* ------------------------------------------------------------------ */
/* Testimonials                                                        */
/* ------------------------------------------------------------------ */

/**
 * Published testimonials. There is no public testimonials endpoint (both
 * GET /api/testimonials and GET /api/admin/testimonials require an admin),
 * so this reads the published snapshots only, like the other public loaders.
 */
export const getPublishedTestimonials = cache(async (): Promise<PublicTestimonial[]> => {
  await db();
  const list = await Testimonial.find({ publishedContent: { $ne: null } })
    .select("publishedContent")
    .lean();
  return snapshots(list)
    .map(({ id, content }) => ({
      id,
      studentName: str(content.studentName),
      courseName: str(content.courseName),
      review: str(content.review),
      rating: num(content.rating, 5),
      studentImage: image(content.studentImage),
      isFeatured: bool(content.isFeatured),
      displayOrder: num(content.displayOrder),
      publishedAt: iso(content.publishedAt),
    }))
    .filter((item) => item.studentName && item.review)
    .sort(
      (a, b) =>
        Number(b.isFeatured) - Number(a.isFeatured) || a.displayOrder - b.displayOrder
    );
});

/* ------------------------------------------------------------------ */
/* FAQs                                                                */
/* ------------------------------------------------------------------ */

/** Published general FAQs (four groups, in order), or null if never published. */
export const getPublishedFaqs = cache(async (): Promise<FaqGroupContent[] | null> => {
  await db();
  const doc = (await FaqPage.findOne({ singletonKey: "primary", publishedContent: { $ne: null } })
    .select("publishedContent")
    .lean()) as unknown as { publishedContent?: { groups?: unknown } } | null;
  return doc?.publishedContent ? faqGroupsFrom(doc.publishedContent.groups) : null;
});
