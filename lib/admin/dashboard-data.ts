import "server-only";

import { connectDB } from "@/lib/db";
import { defaultFaqGroups, faqGroupsFrom } from "@/lib/faq";
import { defaultSiteContact } from "@/lib/public/contact";
import Article from "@/models/article";
import Cake from "@/models/cake";
import Course from "@/models/course";
import FaqPage from "@/models/faq-page";
import GalleryItem from "@/models/gallery-item";
import SiteSettings from "@/models/site-settings";
import Testimonial from "@/models/testimonial";

import { ensureAdmin } from "./content-data";
import { adminSections, type AdminSectionKey } from "./navigation";
import { getWebsiteStatus, type WebsiteStatus } from "./site-url";

/*
 * Data for the admin Dashboard. Every number comes from the database: the
 * counts are all saved items (drafts included, as in the sidebar), and the
 * "Still to add" list is worked out from what is actually missing, so an
 * item disappears as soon as it is filled in. Home and About are managed in
 * the website code, so they have no cards here.
 */

export type SiteStatus = {
  /** Host of the configured website address (lib/site-url.ts), or null. */
  domain: string | null;
  /** "View website" link: the configured address, else this site's homepage. */
  url: string;
  label: WebsiteStatus["label"];
  isLive: boolean;
};

export type TodoItem = {
  id: string;
  title: string;
  sectionLabel: string;
  href: string;
};

export type ContentSummary = {
  key: Exclude<AdminSectionKey, "dashboard">;
  title: string;
  /** "Shows on: …" text. */
  showsOn: string;
  /** e.g. "6 courses", "2 published · 1 draft". */
  count: string;
  detail: string | null;
  href: string;
};

export type DashboardData = {
  site: SiteStatus;
  todo: TodoItem[];
  content: ContentSummary[];
};

const s = adminSections;

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const filled = (value: unknown) => typeof value === "string" && value.trim() !== "";

/** "3 published · 1 draft" (null when there is nothing or everything is published). */
function publishDetail(total: number, published: number): string | null {
  if (total === 0) return null;
  const drafts = total - published;
  if (drafts === 0) return "All published";
  return `${published} published · ${plural(drafts, "draft")}`;
}

export async function getDashboardData(): Promise<DashboardData> {
  await ensureAdmin();
  await connectDB();

  const published = { publishedContent: { $ne: null } };
  const [
    courses,
    coursePublished,
    cakes,
    cakePublished,
    galleryTotal,
    galleryPublished,
    testimonialTotal,
    testimonialPublished,
    articles,
    articlePublished,
    faqDoc,
    settings,
  ] = await Promise.all([
    Course.find().select("fee duration nextBatch").lean(),
    Course.countDocuments(published),
    Cake.find().select("name description shortDescription price").lean(),
    Cake.countDocuments(published),
    GalleryItem.countDocuments(),
    GalleryItem.countDocuments(published),
    Testimonial.countDocuments(),
    Testimonial.countDocuments(published),
    Article.find().select("publishedContent.content").lean(),
    Article.countDocuments(published),
    FaqPage.findOne({ singletonKey: "primary" }).select("groups").lean(),
    SiteSettings.findOne({ singletonKey: "primary" }).select("contact").lean(),
  ]);

  /* ---------------- Still to add (from the saved content) ---------------- */

  const todo: TodoItem[] = [];

  const coursesMissing = courses.filter(
    (course) => !course.fee?.amount || !filled(course.duration) || !filled(course.nextBatch)
  ).length;
  if (courses.length === 0) {
    todo.push({ id: "courses", title: "Add your first course", sectionLabel: "Courses", href: s.courses.href });
  } else if (coursesMissing > 0) {
    todo.push({
      id: "course-details",
      title: "Course fees, durations and batches",
      sectionLabel: `Courses · ${plural(coursesMissing, "course")} to complete`,
      href: s.courses.href,
    });
  }

  const cakesMissing = cakes.filter(
    (cake) => !filled(cake.name) || !filled(cake.description) || !filled(cake.price)
  ).length;
  if (cakes.length === 0) {
    todo.push({
      id: "cakes",
      title: "Cake names, descriptions and prices",
      sectionLabel: "Cake Shop · no cakes yet",
      href: s.cakes.href,
    });
  } else if (cakesMissing > 0) {
    todo.push({
      id: "cake-details",
      title: "Cake names, descriptions and prices",
      sectionLabel: `Cake Shop · ${plural(cakesMissing, "cake")} to complete`,
      href: s.cakes.href,
    });
  }

  // Only what visitors can see counts: a draft testimonial or article does
  // not complete these items until it is published.
  if (testimonialPublished === 0) {
    todo.push({
      id: "first-testimonial",
      title: "First student testimonial",
      sectionLabel: testimonialTotal === 0 ? "Testimonials" : "Testimonials · saved as a draft, not published yet",
      href: s.testimonials.href,
    });
  }

  const publishedArticles = articles.filter((article) => article.publishedContent);
  const articlesWithoutText = publishedArticles.filter((article) => !filled(article.publishedContent?.content)).length;
  if (publishedArticles.length === 0 || articlesWithoutText > 0) {
    todo.push({
      id: "article-text",
      title: "Article text for the Journal",
      sectionLabel:
        publishedArticles.length === 0
          ? articles.length === 0
            ? "Journal · no articles yet"
            : "Journal · no published articles yet"
          : `Journal · ${plural(articlesWithoutText, "published article")} without text`,
      href: s.blog.href,
    });
  }

  const contact = settings?.contact;
  const contactMissing = [
    filled(contact?.googleMapsUrl) ? null : "Google Maps link",
    filled(contact?.openingHours) ? null : "opening hours",
  ].filter(Boolean);
  if (contactMissing.length > 0) {
    const title = contactMissing.join(" and ");
    todo.push({
      id: "maps-hours",
      title: title.charAt(0).toUpperCase() + title.slice(1),
      sectionLabel: "Contact details",
      href: s.contact.href,
    });
  }

  /* ---------------- What you can edit ---------------- */

  // Until the FAQs are first saved, the website shows the starter questions.
  const faqGroups = faqDoc ? faqGroupsFrom(faqDoc.groups) : defaultFaqGroups(defaultSiteContact());
  const faqCount = faqGroups.reduce((total, group) => total + group.questions.length, 0);

  const contactFields = [
    contact?.phone,
    contact?.whatsapp,
    contact?.email,
    contact?.address,
    contact?.googleMapsUrl,
    contact?.openingHours,
  ];
  const contactFilled = contactFields.filter(filled).length;

  const content: ContentSummary[] = [
    {
      key: "courses",
      title: s.courses.label,
      showsOn: "Classes page, course pages and the homepage",
      count: plural(courses.length, "course"),
      detail: publishDetail(courses.length, coursePublished),
      href: s.courses.href,
    },
    {
      key: "cakes",
      title: s.cakes.label,
      showsOn: "Cake Shop, cake pages and the homepage",
      count: plural(cakes.length, "cake"),
      detail: publishDetail(cakes.length, cakePublished),
      href: s.cakes.href,
    },
    {
      key: "gallery",
      title: s.gallery.label,
      showsOn: "Gallery page and the homepage",
      count: plural(galleryTotal, "photo"),
      detail: publishDetail(galleryTotal, galleryPublished),
      href: s.gallery.href,
    },
    {
      key: "testimonials",
      title: s.testimonials.label,
      showsOn: "Testimonials page and the homepage",
      count: plural(testimonialTotal, "story", "stories"),
      detail: publishDetail(testimonialTotal, testimonialPublished),
      href: s.testimonials.href,
    },
    {
      key: "blog",
      title: "Journal",
      showsOn: "Baking Journal and article pages",
      count: plural(articles.length, "article"),
      detail: publishDetail(articles.length, articlePublished),
      href: s.blog.href,
    },
    {
      key: "faqs",
      title: s.faqs.label,
      showsOn: "FAQs page",
      count: plural(faqCount, "question"),
      detail: faqDoc ? null : "Starter questions",
      href: s.faqs.href,
    },
    {
      key: "contact",
      title: "Contact details",
      showsOn: "Contact page, footer and WhatsApp buttons",
      count: `${contactFilled} of ${contactFields.length} details`,
      detail: "Phone, address, map",
      href: s.contact.href,
    },
  ];

  const website = getWebsiteStatus();
  return {
    site: { domain: website.url?.host ?? null, url: website.href, label: website.label, isLive: website.isLive },
    todo,
    content,
  };
}
