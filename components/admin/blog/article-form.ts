import { BLOG_CATEGORIES } from "@/lib/admin/categories";
import { SLUG_PATTERN } from "@/lib/admin/slug";
import type { ArticleContent, ArticleRecord } from "@/lib/admin/types";

/** Journal page description (listing header and its loading state). */
export const JOURNAL_DESCRIPTION =
  "Articles on the Baking Journal page and their article pages. The featured article sits at the top of the Journal page.";

export type ArticleForm = Omit<ArticleContent, "content" | "readMinutes"> & {
  /** Article body, written in Markdown with the toolbar. */
  content: string;
  /** Read time as typed ("" = estimated from the text). */
  readMinutes: string;
};

export function toArticleForm(article: ArticleRecord | null, nextDisplayOrder: number): ArticleForm {
  if (!article) {
    return {
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      category: BLOG_CATEGORIES[0],
      tags: [],
      coverImage: null,
      coverCaption: "",
      author: { name: "Luna Baking Academy", designation: "" },
      publishDate: "",
      readMinutes: "",
      isFeatured: false,
      displayOrder: nextDisplayOrder,
      seo: { title: "", description: "" },
    };
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, isLive, hasDraftChanges, publishedAt, updatedAt, readMinutes, ...content } = article;
  return { ...content, readMinutes: readMinutes === null ? "" : String(readMinutes) };
}

const minutesOf = (value: string): number | null =>
  /^\d+$/.test(value.trim()) ? Number(value.trim()) : null;

export function articleFormToPayload(form: ArticleForm): ArticleContent {
  return {
    ...form,
    title: form.title.trim(),
    slug: form.slug.trim(),
    excerpt: form.excerpt.trim(),
    content: form.content.trim(),
    category: form.category.trim(),
    coverImage: form.coverImage
      ? { ...form.coverImage, alt: form.coverImage.alt || form.title.trim() }
      : null,
    coverCaption: form.coverImage ? form.coverCaption.trim() : "",
    author: { ...form.author, name: form.author.name.trim() || "Luna Baking Academy" },
    publishDate: form.publishDate.trim(),
    readMinutes: minutesOf(form.readMinutes),
  };
}

/** Same rules as articleContentSchema. */
export function validateArticleForm(form: ArticleForm): Record<string, string> {
  const problems: Record<string, string> = {};
  if (!form.title.trim()) problems.title = "Add a title.";
  if (!form.slug.trim()) problems.slug = "Add a page address.";
  else if (!SLUG_PATTERN.test(form.slug.trim()))
    problems.slug = "Use lowercase letters, numbers and hyphens only.";
  if (!form.excerpt.trim()) problems.excerpt = "Add a short description.";
  if (!form.content.trim()) problems.content = "Write the article before saving.";
  if (!form.category.trim()) problems.category = "Pick a category.";
  const minutes = form.readMinutes.trim();
  if (minutes && (minutesOf(minutes) === null || minutesOf(minutes)! < 1 || minutesOf(minutes)! > 240))
    problems.readMinutes = "Enter whole minutes between 1 and 240, or leave it empty.";
  return problems;
}

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  // Fixed zone so server and browser render the same date (no hydration mismatch).
  timeZone: "Asia/Kolkata",
});

export function formatDate(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : dateFormat.format(date);
}
