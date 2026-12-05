import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { ArticleEditor } from "@/components/admin/blog/article-editor";
import { LoadErrorState, PageHeader } from "@/components/admin/ui/primitives";
import { EditorSkeleton } from "@/components/admin/ui/skeletons";
import { ensureAdmin, safeLoad, getArticlesForAdmin } from "@/lib/admin/content-data";

export const metadata: Metadata = {
  title: "New article",
  robots: { index: false, follow: false },
};

export default function AdminNewPostPage() {
  return (
    <AdminShell crumb="Journal" sub="New article">
      <Suspense
        fallback={
          <>
            <PageHeader back={{ href: "/admin/blog", label: "Back to articles" }} title="New article" />
            <EditorSkeleton rows={2} label="Loading article editor" />
          </>
        }
      >
        <NewPostContent />
      </Suspense>
    </AdminShell>
  );
}

async function NewPostContent() {
  await ensureAdmin();
  const result = await safeLoad("articles", getArticlesForAdmin);
  if (!result.ok) return <LoadErrorState what="the article editor" />;
  // New articles go to the end of the list.
  const nextDisplayOrder = Math.min(
    10000,
    result.data.reduce((max, article) => Math.max(max, article.displayOrder + 1), 0)
  );
  return <ArticleEditor article={null} nextDisplayOrder={nextDisplayOrder} />;
}
