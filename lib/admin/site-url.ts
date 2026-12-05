/**
 * Public website URL from NEXT_PUBLIC_SITE_URL, or null when it is missing
 * or not a valid URL. Shared by the dashboard and the admin header status.
 */
export function getWebsiteUrl(): URL | null {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (!configuredUrl) {
    return null;
  }

  try {
    return new URL(configuredUrl);
  } catch {
    return null;
  }
}
