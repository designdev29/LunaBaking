import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { ArticleEditor } from "@/components/admin/blog/article-editor";
import { EmptyState, LoadErrorState, PageHeader } from "@/components/admin/ui/primitives";
import { EditorSkeleton } from "@/components/admin/ui/skeletons";
import { btn } from "@/components/admin/ui/styles";
import { ensureAdmin, safeLoad, getArticleForEditor } from "@/lib/admin/content-data";

export const metadata: Metadata = {
  title: "Edit article",
  robots: { index: false, follow: false },
};

type Params = PageProps<"/admin/blog/[id]">["params"];

export default function AdminEditPostPage({ params }: PageProps<"/admin/blog/[id]">) {
  return (
    <AdminShell crumb="Journal" sub="Edit article">
      <Suspense
        fallback={
          <>
            <PageHeader back={{ href: "/admin/blog", label: "Back to articles" }} title="Edit article" />
            <EditorSkeleton rows={2} label="Loading article" />
          </>
        }
      >
        <EditPostContent params={params} />
      </Suspense>
    </AdminShell>
  );
}

async function EditPostContent({ params }: { params: Params }) {
  const { id } = await params;
  await ensureAdmin();
  const result = await safeLoad("article", () => getArticleForEditor(id));
  if (!result.ok) return <LoadErrorState what="this article" />;
  const article = result.data;
  if (!article) {
      return (
        <EmptyState
          icon="blog"
          title="Article not found"
          description="It may have been removed. Go back to the list to pick another article."
          action={
            <Link href="/admin/blog" className={btn.primary}>
              Back to articles
            </Link>
          }
        />
      );
    }
  return <ArticleEditor key={article.id} article={article} />;
}
