/**
 * The public website's address, from the environment (never from the
 * database). Used for canonical/Open Graph URLs, share links and the admin
 * "View website" links and status.
 *
 * 1. NEXT_PUBLIC_SITE_URL — the configured address, e.g.
 *    https://lunabakingacademy.in (set it in Vercel › Settings ›
 *    Environment Variables, and in .env.local for local development).
 * 2. On Vercel only: VERCEL_PROJECT_PRODUCTION_URL, the project's production
 *    domain that Vercel provides automatically (its custom domain once one
 *    is assigned). A fallback so a missing variable cannot leave the live
 *    site pointing at localhost.
 *
 * Returns null when neither is set or the value is not an http(s) URL.
 * Note: NEXT_PUBLIC_ values are fixed when the site is built, so a change
 * needs a new deployment.
 */
export function resolveSiteUrl(): URL | null {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const value = configured || (vercelDomain ? `https://${vercelDomain}` : "");
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url : null;
  } catch {
    return null;
  }
}
