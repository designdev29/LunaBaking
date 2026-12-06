import { resolveSiteUrl } from "@/lib/site-url";

/**
 * Public website URL (see lib/site-url.ts), or null when it is not
 * configured. Shared by the dashboard and the admin header status.
 */
export function getWebsiteUrl(): URL | null {
  return resolveSiteUrl();
}

export type WebsiteStatus = {
  /** Configured address, or null. */
  url: URL | null;
  /** Where "View website" goes: the configured address, else this site's own homepage. */
  href: string;
  /**
   * True only on Vercel's production deployment with an address configured:
   * then this admin runs on the live site itself. Elsewhere (local
   * development, preview deployments) a configured address is only
   * "configured", not proof that the site is live.
   */
  isLive: boolean;
  label: "Website is live" | "Website configured" | "Website URL not configured";
};

export function getWebsiteStatus(): WebsiteStatus {
  const url = getWebsiteUrl();
  const isLive = url !== null && process.env.VERCEL_ENV === "production";
  return {
    url,
    href: url ? url.origin + "/" : "/",
    isLive,
    label: isLive ? "Website is live" : url ? "Website configured" : "Website URL not configured",
  };
}
