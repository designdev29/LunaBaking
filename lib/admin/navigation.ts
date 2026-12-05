import type { AdminIconName } from "@/components/admin/admin-icon";

/** Content areas the admin can edit. */
export type AdminSectionKey =
  | "dashboard"
  | "courses"
  | "cakes"
  | "gallery"
  | "testimonials"
  | "blog"
  | "faqs"
  | "contact";

export type AdminNavItem = {
  key: AdminSectionKey;
  label: string;
  href: string;
  icon: AdminIconName;
};

/** Sections whose sidebar link shows an item count (getAdminNavCounts). */
export type AdminNavCountKey = "courses" | "cakes" | "gallery" | "testimonials" | "blog" | "faqs";

/** Item counts beside the sidebar links (null = not shown, e.g. FAQs never saved). */
export type AdminNavCounts = Record<AdminNavCountKey, number | null>;

export type AdminSidebarItem = AdminNavItem & { countKey?: AdminNavCountKey };

export type AdminNavGroup = {
  /** Small caps group heading; null for the ungrouped Dashboard link. */
  label: string | null;
  items: AdminSidebarItem[];
};

export const adminSections: Record<AdminSectionKey, AdminNavItem> = {
  dashboard: { key: "dashboard", label: "Dashboard", href: "/admin", icon: "dashboard" },
  courses: { key: "courses", label: "Courses", href: "/admin/courses", icon: "courses" },
  cakes: { key: "cakes", label: "Cake Shop", href: "/admin/cakes", icon: "cakes" },
  gallery: { key: "gallery", label: "Gallery", href: "/admin/gallery", icon: "gallery" },
  testimonials: { key: "testimonials", label: "Testimonials", href: "/admin/testimonials", icon: "testimonials" },
  blog: { key: "blog", label: "Blog", href: "/admin/blog", icon: "blog" },
  faqs: { key: "faqs", label: "FAQs", href: "/admin/faqs", icon: "faq" },
  contact: { key: "contact", label: "Contact & footer", href: "/admin/contact", icon: "contact" },
};

/**
 * Sidebar grouping from the updated admin reference. The Homepage and About
 * page are managed in the website code (lib/public/defaults.ts), so they have
 * no admin section. Sidebar wording only: "Blog" is shown as
 * "Journal" (the public Baking Journal) and "Contact & footer" as
 * "Contact details"; page titles keep their names.
 */
export const adminNav: AdminNavGroup[] = [
  { label: null, items: [adminSections.dashboard] },
  {
    label: "WEBSITE CONTENT",
    items: [
      { ...adminSections.courses, countKey: "courses" },
      { ...adminSections.cakes, countKey: "cakes" },
      { ...adminSections.gallery, countKey: "gallery" },
      { ...adminSections.testimonials, countKey: "testimonials" },
      { ...adminSections.blog, label: "Journal", countKey: "blog" },
      { ...adminSections.faqs, countKey: "faqs" },
    ],
  },
  { label: "SETTINGS", items: [{ ...adminSections.contact, label: "Contact details" }] },
];

/** Public site homepage, opened by "View website". */
export const PUBLIC_SITE_HREF = "/";
