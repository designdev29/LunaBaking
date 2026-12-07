import { Suspense, type ReactNode } from "react";

import {
  SiteFooter,
  SiteFooterFallback,
  SiteHeader,
  SiteHeaderFallback,
} from "@/components/site/site-chrome";
import { ScrollReveal } from "@/components/site/motion";
import { SplashScreen } from "@/components/site/splash-screen";

/** Public website chrome. The admin app (app/admin) has its own shell. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-crudo">
      <SplashScreen />
      <ScrollReveal />
      <a
        href="#main"
        className="sr-only z-[200] rounded-full bg-rubi px-5 py-3 text-crudo focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Suspense fallback={<SiteHeaderFallback />}>
        <SiteHeader />
      </Suspense>
      <main id="main" className="flex-1">
        {children}
      </main>
      <Suspense fallback={<SiteFooterFallback />}>
        <SiteFooter />
      </Suspense>
    </div>
  );
}
