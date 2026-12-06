/**
 * Central site configuration for Luna Baking Academy.
 *
 * Every business detail below is taken from the supplied design references
 * (Header, Footer, Contact and FAQ artboards). Values that the designs mark as
 * "to be confirmed" are left as `null` so the UI can omit them instead of
 * showing invented information.
 */

import { resolveSiteUrl } from "./site-url";

export const siteConfig = {
  name: "Luna Baking Academy",
  shortName: "Luna",
  tagline: "Learn. Bake. Create.",
  description:
    "Hands-on, in-person baking classes in Villukuri, Kanyakumari. Learn cakes, frosting, fondant, brownies, cookies, breads, pizzas, chocolates and festive bakes with step-by-step guidance.",
  /** Public site URL used for canonical URLs, Open Graph and share links (lib/site-url.ts). */
  url: resolveSiteUrl()?.origin ?? "http://localhost:3000",
  locationShort: "Villukuri, Kanyakumari",
  address: {
    lines: [
      "No: 1-20A, Market Road, Villukuri,",
      "Kalkulam, Madathattuvilai,",
      "Kanniyakumari – 629180, Tamil Nadu, India.",
    ],
    street: "No: 1-20A, Market Road",
    locality: "Villukuri",
    region: "Tamil Nadu",
    postalCode: "629180",
    country: "IN",
  },
  /**
   * Phone number as shown in the design HTML (Header, Footer, Contact, FAQ).
   * NOTE: the supplied homepage screenshot shows 9488884525 instead — confirm
   * with the academy which number is current and update it here only.
   */
  phone: {
    display: "9791384525",
    e164: "+919791384525",
  },
  /** Opening hours are not confirmed in the designs — keep null until supplied. */
  openingHours: null as string | null,
  mapsUrl: "https://maps.google.com/?q=Luna+Baking+Academy+Villukuri",
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=Market+Road,+Villukuri,+Tamil+Nadu+629180&z=15&output=embed",
  instructor: {
    /** Name, qualification and experience are placeholders in the design. */
    name: null as string | null,
    training: "Trained at NATA Institute",
    qualification: null as string | null,
    experience: null as string | null,
  },
} as const;

/* ------------------------------------------------------------------ */
/* WhatsApp                                                            */
/* ------------------------------------------------------------------ */

/** WhatsApp number in international format without "+" (wa.me format). */
export const WHATSAPP_NUMBER = "919791384525";

export const whatsappMessages = {
  general:
    "Hello Luna Baking Academy! I would like to know more about your offline baking classes. Could you please share the available courses, fees and schedule?",
  offers:
    "Hello Luna Baking Academy! Could you please share your current baking class offers and combinations?",
  course: (courseTitle: string) =>
    `Hello! I am interested in the ${courseTitle} at Luna Baking Academy. Could you please share the course details, fees and availability?`,
} as const;

/** Build a wa.me link. Omit `message` for a plain chat link. */
export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const telUrl = `tel:${siteConfig.phone.e164}`;

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

export type NavItem = { label: string; href: string };

/**
 * Cake Shop on the public website. Temporarily off: the /cakes pages answer
 * with the 404 page and every public cake link, section and mention is
 * hidden. Admin › Cake Shop, its APIs and all cake records keep working.
 * Set to true to bring the Cake Shop back.
 */
export const CAKE_SHOP_PUBLIC = true;

const CAKE_SHOP_NAV: NavItem[] = CAKE_SHOP_PUBLIC ? [{ label: "Cake Shop", href: "/cakes" }] : [];

/** Main navigation (Header.dc.html). */
export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Baking Classes", href: "/classes" },
  ...CAKE_SHOP_NAV,
  { label: "Gallery", href: "/gallery" },
  { label: "Journal", href: "/journal" },
  { label: "Contact Us", href: "/contact" },
];

export const footerNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Baking Classes", href: "/classes" },
  ...CAKE_SHOP_NAV,
  { label: "Gallery", href: "/gallery" },
  { label: "Baking Journal", href: "/journal" },
  { label: "Student Experiences", href: "/testimonials" },
  { label: "Contact Us", href: "/contact" },
  { label: "FAQs", href: "/faq" },
];
