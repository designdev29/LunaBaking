/*
 * Shapes of the published content the public website renders. Every field
 * comes from a `publishedContent` snapshot (see the models); draft fields
 * are never read on public pages.
 */

export type PublicImage = { url: string; alt: string };

export type LinkButton = { label: string; href: string };

export type HomepageSectionKey =
  | "hero"
  | "introduction"
  | "benefits"
  | "featuredCourses"
  | "gallery"
  | "testimonials"
  | "callToAction";

export type HomeSection = {
  key: HomepageSectionKey;
  heading: string;
  subheading: string;
  description: string;
  isVisible: boolean;
  image: PublicImage | null;
  buttons: LinkButton[];
  itemsToShow: number | null;
};

export type PublicCourse = {
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  coverImage: PublicImage | null;
  images: PublicImage[];
  duration: string;
  fee: { amount: number; currency: string } | null;
  nextBatch: string;
  certificateOnCompletion: boolean;
  whoCanJoin: string[];
  learningOutcomes: string[];
  syllabus: { title: string; description: string; topics: string[] }[];
  isFeatured: boolean;
  displayOrder: number;
  seo: { title: string; description: string };
};

export type PublicGalleryItem = {
  id: string;
  title: string;
  caption: string;
  /** Stored lowercase (galleryContentSchema). */
  category: string;
  image: PublicImage;
  isVisibleOnGallery: boolean;
  isVisibleOnHomepage: boolean;
  displayOrder: number;
};

export type PublicArticle = {
  title: string;
  slug: string;
  excerpt: string;
  /** Markdown, written with the admin article editor. */
  content: string;
  category: string;
  tags: string[];
  coverImage: PublicImage | null;
  /** Visible caption under the cover photo ("" = none). */
  coverCaption: string;
  author: { name: string; designation: string };
  /** Date chosen in the admin, "YYYY-MM-DD" ("" = use publishedAt). */
  publishDate: string;
  /** Read time chosen in the admin (null = estimate from the text). */
  readMinutes: number | null;
  isFeatured: boolean;
  displayOrder: number;
  seo: { title: string; description: string };
  publishedAt: string | null;
};

export type PublicTestimonial = {
  id: string;
  studentName: string;
  courseName: string;
  review: string;
  rating: number;
  studentImage: PublicImage | null;
  isFeatured: boolean;
  displayOrder: number;
  publishedAt: string | null;
};

/** Contact details for the header, footer and Contact page. */
export type SiteContact = {
  phoneDisplay: string;
  phoneHref: string;
  /** Digits only, international format without "+" (wa.me). */
  whatsappNumber: string;
  email: string;
  /** Name shown above the address (Contact card, footer). */
  academyName: string;
  addressLines: string[];
  /** Opening hours, one entry per line; empty = not shown. */
  openingHours: string[];
  /** Link for "Get Directions" / "Open in Google Maps". */
  mapsUrl: string;
  /** Map on the Contact page; null until a Google Maps link is saved and published. */
  mapsEmbedUrl: string | null;
  social: { label: string; href: string }[];
  footerDescription: string;
  copyrightText: string;
  seo: { siteTitle: string; siteDescription: string };
};

export type Loaded<T> = { ok: true; data: T } | { ok: false };
