import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { JOURNAL_DESCRIPTION } from "@/components/admin/blog/article-form";
import { ArticleList } from "@/components/admin/blog/article-list";
import { LoadErrorState, PageHeader } from "@/components/admin/ui/primitives";
import { TableSkeleton } from "@/components/admin/ui/skeletons";
import { ensureAdmin, safeLoad, getArticlesForAdmin } from "@/lib/admin/content-data";

export const metadata: Metadata = {
  title: "Journal",
  robots: { index: false, follow: false },
};

export default function AdminJournalPage() {
  return (
    <AdminShell crumb="Journal">
      <Suspense
        fallback={
          <>
            <PageHeader title="Journal" description={JOURNAL_DESCRIPTION} />
            <TableSkeleton rows={3} label="Loading articles" />
          </>
        }
      >
        <JournalContent />
      </Suspense>
    </AdminShell>
  );
}

async function JournalContent() {
  await ensureAdmin();
  const result = await safeLoad("articles", getArticlesForAdmin);
  if (!result.ok) {
    return (
      <>
        <PageHeader title="Journal" description={JOURNAL_DESCRIPTION} />
        <LoadErrorState what="the articles" />
      </>
    );
  }
  return <ArticleList initialArticles={result.data} />;
}
