"use client";

import Link from "next/link";
import { useState } from "react";

import { adminApi, deleteImagesQuietly, errorMessage } from "@/lib/admin/api-client";
import type { ArticleRecord } from "@/lib/admin/types";
import { articleDate, articleMinutes } from "@/lib/public/text";
import { AdminIcon } from "../admin-icon";
import { ConfirmDialog } from "../ui/dialogs";
import { Thumb } from "../ui/images";
import { Card, Chip, EmptyState, PageHeader } from "../ui/primitives";
import { btn, tableHeadClass, tableRowClass } from "../ui/styles";
import { useAdminToast } from "../ui/toast";
import { formatDate, JOURNAL_DESCRIPTION } from "./article-form";

/** Journal listing (Journal reference): article, category, actions. */
export function ArticleList({ initialArticles }: { initialArticles: ArticleRecord[] }) {
  const toast = useAdminToast();
  const [articles, setArticles] = useState(initialArticles);
  const [removing, setRemoving] = useState<ArticleRecord | null>(null);
  const [pending, setPending] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);

  async function confirmRemove() {
    if (!removing) return;
    setPending(true);
    setRemoveError(null);
    try {
      await adminApi.delete(`/api/admin/articles/${removing.id}`);
      await deleteImagesQuietly(removing.coverImage ? [removing.coverImage.publicId] : []);
      setArticles((current) => current.filter((article) => article.id !== removing.id));
      toast(`“${removing.title}” removed.`);
      setRemoving(null);
    } catch (error) {
      setRemoveError(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Journal"
        description={JOURNAL_DESCRIPTION}
        actions={
          <Link href="/admin/blog/new" className={btn.primary}>
            <AdminIcon name="plus" size={16} color="#FFFFFF" />
            Write an article
          </Link>
        }
      />

      {articles.length === 0 ? (
        <EmptyState
          icon="blog"
          title="No articles yet"
          description="Share baking tips, recipes and news from the academy. An article appears in the Baking Journal once you publish it."
          action={
            <Link href="/admin/blog/new" className={btn.primary}>
              Write the first article
            </Link>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className={tableHeadClass} aria-hidden="true">
            <span className="flex-1">Article</span>
            <span className="hidden w-[200px] md:block">Category</span>
            <span className="w-[72px] text-right">Actions</span>
          </div>
          <ul className="m-0 list-none p-0" aria-label="Articles">
            {articles.map((article) => (
              <ArticleRow
                key={article.id}
                article={article}
                onRemove={() => {
                  setRemoveError(null);
                  setRemoving(article);
                }}
              />
            ))}
          </ul>
        </Card>
      )}

      {removing ? (
        <ConfirmDialog
          title={`Remove “${removing.title}”?`}
          description="The article will be removed from the Baking Journal. This can't be undone."
          pending={pending}
          error={removeError}
          onCancel={() => setRemoving(null)}
          onConfirm={() => void confirmRemove()}
        />
      ) : null}
    </>
  );
}

function ArticleRow({ article, onRemove }: { article: ArticleRecord; onRemove: () => void }) {
  const href = `/admin/blog/${article.id}`;
  // Same date and read time as the website shows; a draft shows its chosen date, if any.
  const date = formatDate(articleDate(article));
  const minutes = articleMinutes(article);

  return (
    <li className={tableRowClass}>
      <span className="flex min-w-0 flex-1 items-center gap-3.5">
        <Thumb image={article.coverImage} className="h-12 w-[68px]" />
        <span className="flex min-w-0 flex-col gap-1">
          <Link
            href={href}
            className="line-clamp-2 text-[14px] font-semibold md:line-clamp-1 text-[#2A1215] no-underline hover:text-[#7E0F0D] hover:underline"
          >
            {article.title}
          </Link>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[#7A5A5E]">
            {article.isFeatured ? (
              <span className="inline-flex h-5 items-center rounded-[5px] bg-[#7E0F0D] px-2 text-[11px] font-semibold text-white">
                Featured
              </span>
            ) : null}
            <StatusChip article={article} />
            <span>
              {date ?? "Not published yet"} · {minutes} min read
            </span>
          </span>
          <span className="md:hidden">
            <Chip tone="biscuit">{article.category}</Chip>
          </span>
        </span>
      </span>
      <span className="hidden w-[200px] flex-none md:block">
        <Chip tone="biscuit">{article.category}</Chip>
      </span>
      <span className="flex w-[72px] flex-none justify-end gap-0.5">
        <Link href={href} className={btn.icon} aria-label={`Edit ${article.title}`}>
          <AdminIcon name="edit" size={16} color="#7A5A5E" />
        </Link>
        <button type="button" className={btn.icon} onClick={onRemove} aria-label={`Remove ${article.title}`}>
          <AdminIcon name="trash" size={16} color="#B42318" />
        </button>
      </span>
    </li>
  );
}

/** Only shown when the website is not up to date with this article. */
function StatusChip({ article }: { article: ArticleRecord }) {
  if (!article.isLive) return <Chip tone="amber" className="h-5 text-[11px]">Draft</Chip>;
  if (article.hasDraftChanges) return <Chip tone="amber" className="h-5 text-[11px]">Unpublished changes</Chip>;
  return null;
}
