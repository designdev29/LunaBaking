import type { Metadata } from "next";
import { Suspense } from "react";

import { NotFoundView } from "@/components/site/not-found-view";
import {
  SiteFooter,
  SiteFooterFallback,
  SiteHeader,
  SiteHeaderFallback,
} from "@/components/site/site-chrome";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/** Unmatched URLs: the public 404 with the site header and footer. */
export default function NotFound() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-crudo">
      <Suspense fallback={<SiteHeaderFallback />}>
        <SiteHeader />
      </Suspense>
      <main id="main" className="flex-1">
        <NotFoundView />
      </main>
      <Suspense fallback={<SiteFooterFallback />}>
        <SiteFooter />
      </Suspense>
    </div>
  );
}
