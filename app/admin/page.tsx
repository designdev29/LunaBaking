import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { ContentCard } from "@/components/admin/dashboard/content-card";
import { StillToAddCard } from "@/components/admin/dashboard/still-to-add-card";
import { WebsitePreviewCard } from "@/components/admin/dashboard/website-preview-card";
import { TableSkeleton } from "@/components/admin/ui/skeletons";
import { getDashboardData } from "@/lib/admin/dashboard-data";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

/*
 * The dashboard reads MongoDB, which with `cacheComponents` must happen
 * inside <Suspense> (request-time data). The shell and heading prerender;
 * the cards stream in.
 */
export default function AdminDashboardPage() {
  return (
    <AdminShell crumb="Dashboard">
      <div className="flex flex-col gap-1.5">
        <h1 className="m-0 text-[24px] font-bold">Welcome back</h1>
        <p className="m-0 max-w-[720px] text-[14px] leading-[1.5] text-[#7A5A5E]">
          Update your courses, cakes, gallery photos, student stories, Journal articles, FAQs and contact details.
          Save your changes as a draft, then publish them: they go live on the website as soon as you publish.
        </p>
      </div>

      <Suspense fallback={<TableSkeleton rows={4} label="Loading dashboard" />}>
        <DashboardContent />
      </Suspense>
    </AdminShell>
  );
}

async function DashboardContent() {
  // Request-time only: never query the database while prerendering.
  await connection();
  const { site, todo, content } = await getDashboardData();

  return (
    <>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <WebsitePreviewCard site={site} />
        <StillToAddCard items={todo} />
      </div>

      <section aria-labelledby="what-you-can-edit-heading" className="mt-2 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="what-you-can-edit-heading" className="m-0 text-[16px] font-semibold">
            What you can edit
          </h2>
          <p className="m-0 text-[13px] text-[#7A5A5E]">
            Each card shows where the content appears on the website and how much has been added.
          </p>
        </div>
        <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 xl:grid-cols-4">
          {content.map((item) => (
            <li key={item.key} className="flex">
              <ContentCard item={item} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
