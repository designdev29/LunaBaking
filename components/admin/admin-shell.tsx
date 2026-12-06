
import type { ReactNode } from "react";

import { getAdminNavCounts } from "@/lib/admin/content-data";
import { getWebsiteStatus } from "@/lib/admin/site-url";
import { adminFont } from "./fonts";
import { AdminMobileNav, AdminSidebar } from "./admin-sidebar";
import { AdminToastProvider } from "./ui/toast";

type AdminShellProps = {
  crumb: string;
  /** Optional third breadcrumb level, e.g. "Hero" or a course title. */
  sub?: ReactNode;
  children: ReactNode;
};

export function AdminShell({
  crumb,
  sub,
  children,
}: AdminShellProps) {
  // Website address and status from the environment (lib/site-url.ts).
  const website = getWebsiteStatus();
  // Not awaited: the sidebar reads it with use() inside its Suspense boundary.
  const navCounts = getAdminNavCounts();
  return (
    <div
      className={`${adminFont.className} flex min-h-dvh flex-1 bg-[#F7F2EC] text-[14px] text-[#2A1215] [&_:focus-visible]:outline-offset-2`}
    >
      <AdminSidebar counts={navCounts} websiteHref={website.href} />

      <AdminToastProvider>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 flex h-16 flex-none items-center justify-between gap-4 border-b border-[#ECE2D9] bg-white px-4 sm:px-8 lg:static">
            <div className="flex min-w-0 items-center gap-3">
              <AdminMobileNav counts={navCounts} websiteHref={website.href} />
              <nav
                aria-label="Breadcrumb"
                className="flex min-w-0 items-center gap-2 text-[13px] text-[#7A5A5E]"
              >
                Admin
                <span aria-hidden="true">/</span>
                <strong
                  aria-current={sub ? undefined : "page"}
                  className="truncate font-semibold text-[#2A1215]"
                >
                  {crumb}
                </strong>
                {sub ? (
                  <>
                    <span aria-hidden="true">/</span>
                    <span
                      aria-current="page"
                      className="truncate text-[#2A1215]"
                    >
                      {sub}
                    </span>
                  </>
                ) : null}
              </nav>
            </div>

            <span className="flex flex-none items-center gap-2.5 text-[13px] text-[#7A5A5E]">
              <span
                aria-hidden="true"
                className={`size-2 rounded-full ${
                  website.url ? "bg-[#3B9A5A]" : "bg-[#C9B5B8]"
                }`}
              />
              <span className="sr-only sm:not-sr-only">
                {website.label}
                {website.url ? <span className="hidden md:inline"> · {website.url.host}</span> : null}
              </span>
            </span>
          </header>

          <main className="flex w-full max-w-[1180px] flex-1 flex-col gap-6 p-5 sm:p-8">
            {children}
          </main>
        </div>
      </AdminToastProvider>
    </div>
  );
}
