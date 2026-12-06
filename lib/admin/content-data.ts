import "server-only";

import { redirect, unstable_rethrow } from "next/navigation";
import { cache } from "react";
import mongoose from "mongoose";

import { requireAdmin } from "@/lib/auth-guard";
import { connectDB } from "@/lib/db";
import type { AdminNavCounts } from "@/lib/admin/navigation";
import { defaultFaqGroups, faqGroupsFrom } from "@/lib/faq";
import { defaultSiteContact, toWhatsappNumber } from "@/lib/public/contact";
import { getSiteContact, toCourse as toPublicCourse } from "@/lib/public/content";
import type { PublicArticle, PublicCourse } from "@/lib/public/types";
import Article from "@/models/article";
import Cake from "@/models/cake";
import CakeCategoryList from "@/models/cake-category-list";
import Course from "@/models/course";
import GalleryItem from "@/models/gallery-item";
import FaqPage from "@/models/faq-page";
import SiteSettings from "@/models/site-settings";
import Testimonial from "@/models/testimonial";

import type {
  ArticleRecord,
  CakeCategory,
  CakeRecord,
  CourseRecord,
  GalleryRecord,
  ImageValue,
  Publication,
  FaqRecord,
  SiteSettingsRecord,
  TestimonialRecord,
} from "./types";

/*
 * Read-only loaders for the admin editors. They query the same models the
 * GET handlers in app/api/admin/* use; every write goes through those API
 * routes from the client. Each loader re-checks the admin session (the
 * proxy only checks that a session cookie exists).
 */

/** Redirects to the login page unless an active admin is signed in. */
export const ensureAdmin = cache(async () => {
  const authorization = await requireAdmin();
  if (!authorization.authorized) redirect("/admin/login");
});

/**
 * Every saved item (drafts included), as listed on each admin page. Resolves
 * to null instead of failing, so the sidebar simply shows no counts.
 */
export const getAdminNavCounts = cache(async (): Promise<AdminNavCounts | null> => {
  try {
    const authorization = await requireAdmin();
    if (!authorization.authorized) return null;
    await connectDB();
    const [courses, cakes, gallery, testimonials, blog, faqDoc] = await Promise.all([
      Course.countDocuments(),
      Cake.countDocuments(),
      GalleryItem.countDocuments(),
      Testimonial.countDocuments(),
      Article.countDocuments(),
      FaqPage.findOne({ singletonKey: "primary" }).select("groups").lean(),
    ]);
    // Questions in the saved FAQs; no count until they are first saved.
    const faqs = faqDoc
      ? faqGroupsFrom(faqDoc.groups).reduce((total, group) => total + group.questions.length, 0)
      : null;
    return { courses, cakes, gallery, testimonials, blog, faqs };
  } catch (error) {
    unstable_rethrow(error); // keep prerender signals working
    console.error("Admin sidebar counts failed:", error);
    return null;
  }
});

export type Loaded<T> = { ok: true; data: T } | { ok: false };

/**
 * Runs a loader and reports failure as a value, so pages can render an
 * error state without building JSX inside try/catch.
 */
export async function safeLoad<T>(label: string, load: () => Promise<T>): Promise<Loaded<T>> {
  try {
    return { ok: true, data: await load() };
  } catch (error) {
    unstable_rethrow(error); // let redirect()/notFound() and prerender signals through
    console.error(`Admin ${label} load failed:`, error);
    return { ok: false };
  }
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

// Loose shape of a lean Mongoose document before we pick fields from it.
type Doc = Record<string, unknown>;

const str = (value: unknown, fallback = ""): string =>
  typeof value === "string" ? value : fallback;
const num = (value: unknown, fallback = 0): number =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;
const bool = (value: unknown, fallback = false): boolean =>
  typeof value === "boolean" ? value : fallback;
const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
const obj = (value: unknown): Doc =>
  value && typeof value === "object" ? (value as Doc) : {};
const iso = (value: unknown): string | null =>
  value instanceof Date ? value.toISOString() : typeof value === "string" ? value : null;

function image(value: unknown): ImageValue | null {
  const record = obj(value);
  const url = str(record.url);
  const publicId = str(record.publicId);
  return url && publicId ? { url, publicId, alt: str(record.alt) } : null;
}

function images(value: unknown): ImageValue[] {
  return Array.isArray(value)
    ? value.map(image).filter((item): item is ImageValue => item !== null)
    : [];
}

function publication(doc: Doc | null): Publication {
  return {
    isLive: Boolean(doc?.publishedContent),
    hasDraftChanges: !doc || doc.status !== "published",
    publishedAt: iso(doc?.publishedAt),
    updatedAt: iso(doc?.updatedAt),
  };
}

const idOf = (doc: Doc) => String(doc._id);

/* ------------------------------------------------------------------ */
/* Singletons                                                          */
/* ------------------------------------------------------------------ */

export async function getSiteSettingsForEditor(): Promise<SiteSettingsRecord> {
  await ensureAdmin();
  await connectDB();
  const doc = (await SiteSettings.findOne({ singletonKey: "primary" }).lean()) as unknown as Doc | null;

  const contact = obj(doc?.contact);
  const social = obj(doc?.socialLinks);
  const footer = obj(doc?.footer);
  const seo = obj(doc?.seo);

  // Empty fields start from what the website shows today (never the Maps
  // link or opening hours: those have no confirmed built-in value). An
  // empty WhatsApp number uses the saved phone number, as on the website.
  const builtIn = defaultSiteContact();
  const savedPhone = str(contact.phone).trim();
  const shown = {
    phone: builtIn.phoneDisplay,
    whatsapp: savedPhone
      ? savedPhone
      : builtIn.whatsappNumber === toWhatsappNumber(builtIn.phoneDisplay)
        ? builtIn.phoneDisplay
        : `+${builtIn.whatsappNumber}`,
    academyName: builtIn.academyName,
    address: builtIn.addressLines.join("\n"),
  };
  const prefilled: SiteSettingsRecord["prefilled"] = [];
  const valueOf = (key: keyof typeof shown) => {
    const saved = str(contact[key]).trim();
    if (saved) return saved;
    prefilled.push(key);
    return shown[key];
  };

  return {
    contact: {
      email: str(contact.email),
      phone: valueOf("phone"),
      whatsapp: valueOf("whatsapp"),
      academyName: valueOf("academyName"),
      address: valueOf("address"),
      googleMapsUrl: str(contact.googleMapsUrl),
      openingHours: str(contact.openingHours),
    },
    socialLinks: {
      instagram: str(social.instagram),
      facebook: str(social.facebook),
      youtube: str(social.youtube),
    },
    footer: {
      description: str(footer.description),
      copyrightText: str(footer.copyrightText),
    },
    seo: {
      siteTitle: str(seo.siteTitle, "Luna Baking Academy"),
      siteDescription: str(seo.siteDescription),
    },
    prefilled,
    ...publication(doc),
  };
}

/* ------------------------------------------------------------------ */
/* Courses                                                             */
/* ------------------------------------------------------------------ */

function toCourse(doc: Doc): CourseRecord {
  const fee = obj(doc.fee);
  const seo = obj(doc.seo);
  return {
    id: idOf(doc),
    title: str(doc.title),
    slug: str(doc.slug),
    shortDescription: str(doc.shortDescription),
    description: str(doc.description),
    coverImage: image(doc.coverImage),
    images: images(doc.images),
    duration: str(doc.duration),
    fee: doc.fee ? { amount: num(fee.amount), currency: "INR" } : null,
    classFormat: "in-person",
    nextBatch: str(doc.nextBatch),
    certificateOnCompletion: bool(doc.certificateOnCompletion),
    whoCanJoin: strings(doc.whoCanJoin),
    learningOutcomes: strings(doc.learningOutcomes),
    syllabus: Array.isArray(doc.syllabus)
      ? (doc.syllabus as Doc[]).map((item) => ({
          title: str(item.title),
          description: str(item.description),
          topics: strings(item.topics),
          displayOrder: num(item.displayOrder),
        }))
      : [],
    isFeatured: bool(doc.isFeatured),
    displayOrder: num(doc.displayOrder),
    seo: { title: str(seo.title), description: str(seo.description) },
    createdAt: iso(doc.createdAt),
    ...publication(doc),
  };
}

export async function getCoursesForAdmin(): Promise<CourseRecord[]> {
  await ensureAdmin();
  await connectDB();
  // Same ordering as GET /api/admin/courses.
  const docs = (await Course.find({})
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean()) as unknown as Doc[];
  return docs.map(toCourse);
}

export const getCourseForEditor = cache(
  async (id: string): Promise<CourseRecord | null> => {
    await ensureAdmin();
    if (!mongoose.isValidObjectId(id)) return null;
    await connectDB();
    const doc = (await Course.findById(id).lean()) as unknown as Doc | null;
    return doc ? toCourse(doc) : null;
  }
);

/**
 * The saved draft of a course as the website would show it, for the admin
 * "Preview course" button (/classes/[slug]?preview=<id>). Null unless a
 * signed-in admin asks, so the preview parameter does nothing for visitors.
 */
export const getCoursePreview = cache(async (id: string): Promise<PublicCourse | null> => {
  const authorization = await requireAdmin();
  if (!authorization.authorized || !mongoose.isValidObjectId(id)) return null;
  await connectDB();
  const doc = (await Course.findById(id).lean()) as unknown as Doc | null;
  return doc ? toPublicCourse(doc) : null;
});

/** Course titles for the testimonial "Course attended" select. */
export async function getCourseTitles(): Promise<string[]> {
  await ensureAdmin();
  await connectDB();
  const docs = (await Course.find({})
    .select("title")
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean()) as unknown as Doc[];
  return docs.map((doc) => str(doc.title)).filter(Boolean);
}

/* ------------------------------------------------------------------ */
/* Gallery                                                             */
/* ------------------------------------------------------------------ */

export async function getGalleryForAdmin(): Promise<GalleryRecord[]> {
  await ensureAdmin();
  await connectDB();
  // Same ordering as GET /api/admin/gallery.
  const docs = (await GalleryItem.find({})
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean()) as unknown as Doc[];

  return docs.flatMap((doc) => {
    const img = image(doc.image);
    if (!img) return [];
    return [
      {
        id: idOf(doc),
        title: str(doc.title),
        caption: str(doc.caption),
        category: str(doc.category),
        image: img,
        isVisibleOnGallery: bool(doc.isVisibleOnGallery, true),
        isVisibleOnHomepage: bool(doc.isVisibleOnHomepage),
        displayOrder: num(doc.displayOrder),
        ...publication(doc),
      },
    ];
  });
}

/* ------------------------------------------------------------------ */
/* Testimonials                                                        */
/* ------------------------------------------------------------------ */

export async function getTestimonialsForAdmin(): Promise<TestimonialRecord[]> {
  await ensureAdmin();
  await connectDB();
  const docs = (await Testimonial.find({})
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean()) as unknown as Doc[];

  return docs.map((doc) => ({
    id: idOf(doc),
    studentName: str(doc.studentName),
    courseName: str(doc.courseName),
    review: str(doc.review),
    rating: num(doc.rating, 5),
    studentImage: image(doc.studentImage),
    isFeatured: bool(doc.isFeatured),
    displayOrder: num(doc.displayOrder),
    ...publication(doc),
  }));
}

/* ------------------------------------------------------------------ */
/* Articles                                                            */
/* ------------------------------------------------------------------ */

function toArticle(doc: Doc): ArticleRecord {
  const author = obj(doc.author);
  const seo = obj(doc.seo);
  return {
    id: idOf(doc),
    title: str(doc.title),
    slug: str(doc.slug),
    excerpt: str(doc.excerpt),
    content: str(doc.content),
    category: str(doc.category),
    tags: strings(doc.tags),
    coverImage: image(doc.coverImage),
    coverCaption: str(doc.coverCaption),
    author: {
      name: str(author.name, "Luna Baking Academy"),
      designation: str(author.designation),
    },
    publishDate: str(doc.publishDate),
    readMinutes: typeof doc.readMinutes === "number" ? doc.readMinutes : null,
    isFeatured: bool(doc.isFeatured),
    displayOrder: num(doc.displayOrder),
    seo: { title: str(seo.title), description: str(seo.description) },
    ...publication(doc),
  };
}

export async function getArticlesForAdmin(): Promise<ArticleRecord[]> {
  await ensureAdmin();
  await connectDB();
  // Same ordering as GET /api/admin/articles.
  const docs = (await Article.find({})
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean()) as unknown as Doc[];
  return docs.map(toArticle);
}

/**
 * The saved draft of one article in the public article shape, for the
 * "Preview article" button. Resolves to null for anyone who is not a
 * signed-in admin, so the public page simply shows the published version.
 */
export const getArticlePreview = cache(async (id: string): Promise<PublicArticle | null> => {
  const authorization = await requireAdmin();
  if (!authorization.authorized || !mongoose.isValidObjectId(id)) return null;
  await connectDB();
  const doc = (await Article.findById(id).lean()) as unknown as Doc | null;
  if (!doc) return null;
  const article = toArticle(doc);
  return {
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    content: article.content,
    category: article.category,
    tags: article.tags,
    coverImage: article.coverImage ? { url: article.coverImage.url, alt: article.coverImage.alt } : null,
    coverCaption: article.coverCaption,
    author: { ...article.author, name: article.author.name.trim() || "Luna Baking Academy" },
    publishDate: article.publishDate,
    readMinutes: article.readMinutes,
    isFeatured: article.isFeatured,
    displayOrder: article.displayOrder,
    seo: article.seo,
    publishedAt: article.publishedAt,
  };
});

export const getArticleForEditor = cache(
  async (id: string): Promise<ArticleRecord | null> => {
    await ensureAdmin();
    if (!mongoose.isValidObjectId(id)) return null;
    await connectDB();
    const doc = (await Article.findById(id).lean()) as unknown as Doc | null;
    return doc ? toArticle(doc) : null;
  }
);

/* ------------------------------------------------------------------ */
/* Cake Shop                                                           */
/* ------------------------------------------------------------------ */

function toCake(doc: Doc): CakeRecord {
  return {
    id: idOf(doc),
    name: str(doc.name),
    slug: str(doc.slug),
    category: str(doc.category),
    shortDescription: str(doc.shortDescription),
    description: str(doc.description),
    images: images(doc.images),
    noteLeft: str(doc.noteLeft),
    noteRight: str(doc.noteRight),
    flavour: str(doc.flavour),
    size: str(doc.size),
    price: str(doc.price),
    isFeatured: bool(doc.isFeatured),
    showOnHomepage: bool(doc.showOnHomepage),
    displayOrder: num(doc.displayOrder),
    ...publication(doc),
  };
}

export async function getCakesForAdmin(): Promise<CakeRecord[]> {
  await ensureAdmin();
  await connectDB();
  // Same ordering as GET /api/admin/cakes and the website.
  const docs = (await Cake.find({})
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean()) as unknown as Doc[];
  return docs.map(toCake);
}

export const getCakeForEditor = cache(
  async (id: string): Promise<CakeRecord | null> => {
    await ensureAdmin();
    if (!mongoose.isValidObjectId(id)) return null;
    await connectDB();
    const doc = (await Cake.findById(id).lean()) as unknown as Doc | null;
    return doc ? toCake(doc) : null;
  }
);

/** The editable cake category list, in order. */
export async function getCakeCategoriesForAdmin(): Promise<CakeCategory[]> {
  await ensureAdmin();
  await connectDB();
  const doc = (await CakeCategoryList.findOne({ singletonKey: "primary" }).lean()) as unknown as Doc | null;
  return (Array.isArray(doc?.categories) ? (doc.categories as Doc[]) : []).map((category) => ({
    id: idOf(category),
    name: str(category.name),
  }));
}

/* ------------------------------------------------------------------ */
/* FAQs                                                                */
/* ------------------------------------------------------------------ */

/**
 * The saved FAQ draft, or (before the first save) the questions and answers
 * the public FAQ page currently shows, so the admin starts from live content.
 */
export async function getFaqsForEditor(): Promise<FaqRecord> {
  await ensureAdmin();
  await connectDB();
  const doc = (await FaqPage.findOne({ singletonKey: "primary" }).lean()) as unknown as Doc | null;
  if (doc) return { groups: faqGroupsFrom(doc.groups), isSaved: true, ...publication(doc) };
  const contact = await getSiteContact();
  return { groups: defaultFaqGroups(contact), isSaved: false, ...publication(null) };
}
