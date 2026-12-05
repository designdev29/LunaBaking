import { Suspense, type ReactNode } from "react";

import { defaultSiteContact } from "@/lib/public/contact";
import { getSiteContact } from "@/lib/public/content";
import type { SiteContact } from "@/lib/public/types";

type Render = (contact: SiteContact) => ReactNode;

async function Resolved({ render }: { render: Render }) {
  return render(await getSiteContact());
}

/**
 * Renders static markup that needs the published phone / WhatsApp number.
 * The design-reference details show until the site settings are read, so
 * the section is part of the instant static shell.
 */
export function WithContact({ children }: { children: Render }) {
  return (
    <Suspense fallback={children(defaultSiteContact())}>
      <Resolved render={children} />
    </Suspense>
  );
}
