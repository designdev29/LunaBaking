import { siteConfig, WHATSAPP_NUMBER } from "@/lib/config";

import type { SiteContact } from "./types";

/**
 * Contact details used when a site-settings field has not been published
 * yet. They come from lib/config.ts, which holds the details shown in the
 * design references. A published, non-empty value always wins.
 */
export const DEFAULT_FOOTER_DESCRIPTION =
  "A place to explore baking, develop practical skills and create something special. Join us to discover the joy of baking.";

export function defaultSiteContact(): SiteContact {
  return {
    phoneDisplay: siteConfig.phone.display,
    phoneHref: `tel:${siteConfig.phone.e164}`,
    whatsappNumber: WHATSAPP_NUMBER,
    email: "",
    academyName: siteConfig.name,
    addressLines: [...siteConfig.address.lines],
    openingHours: siteConfig.openingHours ? [siteConfig.openingHours] : [],
    mapsUrl: siteConfig.mapsUrl,
    // The map is shown only once the admin saves a Google Maps link.
    mapsEmbedUrl: null,
    social: [],
    footerDescription: DEFAULT_FOOTER_DESCRIPTION,
    copyrightText: "",
    seo: { siteTitle: siteConfig.name, siteDescription: siteConfig.description },
  };
}

/** "+91 97913 84525" / "09791384525" → "+919791384525" (Indian numbers). */
export function toE164(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (phone.trim().startsWith("+")) return `+${digits}`;
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `+91${digits.slice(1)}`;
  return `+${digits}`;
}

/** wa.me wants the international number without "+". */
export function toWhatsappNumber(phone: string): string {
  return toE164(phone).replace(/^\+/, "");
}

/** Build a wa.me link for the academy's WhatsApp number. */
export function waLink(number: string, message?: string): string {
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** Google Maps embed for an address (the settings store a link, not an embed). */
export function mapsEmbedFor(address: string): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=15&output=embed`;
}

export const cakeOrderMessage = (cakeName: string) =>
  `Hello Luna Baking Academy! I am interested in ordering ${cakeName}. Could you please share the availability, price and pickup details?`;

export const CAKE_ENQUIRY_MESSAGE =
  "Hello Luna Baking Academy! I would like to enquire about ordering a cake. Could you please share the available cakes, prices and pickup details?";
