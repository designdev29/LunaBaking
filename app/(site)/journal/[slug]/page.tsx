import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Avatar, JournalCard, toJournalSummary } from "@/components/site/cards";
import { Markdown } from "@/components/site/markdown";
import { ButtonLink, Crumb, FillImage } from "@/components/site/primitives";
import { ShareButtons } from "@/components/site/share-buttons";
import { Bone, TextSkeleton } from "@/components/site/skeletons";
import { getArticlePreview } from "@/lib/admin/content-data";
import { siteConfig } from "@/lib/config";
import { attempt, getPublishedArticle, getPublishedArticles } from "@/lib/public/content";
import { articleDate, articleMinutes, formatDate, summary } from "@/lib/public/text";
import type { PublicArticle } from "@/lib/public/types";

type Props = PageProps<"/journal/[slug]">;

/**
 * `?preview=<article id>` shows the saved draft instead of the published
 * version (the admin "Preview article" button). It only works for a
 * signed-in admin; for anyone else the parameter is ignored.
 */
async function previewOf(searchParams: Props["searchParams"]): Promise<PublicArticle | null> {
  const { preview } = await searchParams;
  if (typeof preview !== "string" || !preview) return null;
  const result = await attempt("article preview", () => getArticlePreview(preview));
  return result.ok ? result.data : null;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const preview = await previewOf(searchParams);
  if (preview) {
    return { title: `Preview: ${preview.title}`, robots: { index: false, follow: false } };
  }
  const { slug } = await params;
  const result = await attempt("article metadata", () => getPublishedArticle(slug));
  const article = result.ok ? result.data : null;
  if (!article) return { title: "Baking Journal" };
  return {
    title: article.seo.title ? { absolute: article.seo.title } : article.title,
    description: article.seo.description || summary(article.excerpt),
    alternates: { canonical: `/journal/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: summary(article.excerpt),
      publishedTime: articleDate(article) ?? undefined,
      authors: [article.author.name],
      ...(article.coverImage
        ? { images: [{ url: article.coverImage.url, alt: article.coverImage.alt || article.title }] }
        : {}),
    },
  };
}

/** Article.dc.html — a published article, rendered from its Markdown. */
export default function ArticlePage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <ArticleContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

function ArticleSkeleton() {
  return (
    <div className="mx-auto flex max-w-[900px] flex-col gap-8 px-5 pt-12 pb-24">
      <TextSkeleton lines={1} />
      <Bone className="aspect-[21/9] w-full rounded-[28px]" />
      <TextSkeleton lines={5} />
    </div>
  );
}

async function ArticleContent({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const preview = await previewOf(searchParams);
  let article = preview;
  if (!article) {
    const { slug } = await params;
    const result = await attempt("article", () => getPublishedArticle(slug));
    if (!result.ok) throw new Error("The article could not be loaded.");
    article = result.data;
  }
  if (!article) notFound();

  const url = new URL(`/journal/${article.slug}`, siteConfig.url).toString();
  const dateIso = articleDate(article);
  const date = formatDate(dateIso);

  return (
    <>
      {preview ? (
        <p
          role="status"
          className="sticky top-[var(--site-header-h,0px)] z-50 m-0 bg-merlot px-5 py-2.5 text-center text-[14px] text-crudo"
        >
          <strong className="font-semibold">Preview</strong> · the last saved version of this article. Visitors
          see it after you publish.
        </p>
      ) : null}
      <header className="mx-auto flex max-w-[900px] flex-col gap-5 px-5 pt-12 pb-10">
        <Crumb
          items={[
            { label: "Home", href: "/" },
            { label: "Baking Journal", href: "/journal" },
            { label: article.category },
          ]}
        />
        <Link
          href="/journal"
          className="self-start rounded-full border-[1.5px] border-rubi px-3.5 py-[7px] text-[11px] font-semibold tracking-[0.14em] text-rubi uppercase no-underline hover:bg-blush"
        >
          {article.category}
        </Link>
        <h1 className="display text-[clamp(48px,6.4vw,84px)]">{article.title}</h1>
        <div className="flex flex-wrap items-center gap-3.5 border-t-[1.5px] border-dashed border-rubi/35 pt-2 text-[14px] text-muted-ink">
          <Avatar name={article.author.name} image={null} size={44} className="mt-2 text-[20px]" />
          <span className="mt-2">
            <strong className="text-merlot">{article.author.name}</strong>
            {article.author.designation ? `, ${article.author.designation}` : null}
            {date ? (
              <>
                {" · "}
                <time dateTime={dateIso ?? undefined}>{date}</time>
              </>
            ) : null}
            {` · ${articleMinutes(article)} min read`}
          </span>
        </div>
      </header>

      {article.coverImage ? (
        <figure className="wrap mb-16">
          <div className="relative aspect-[21/9] overflow-hidden rounded-[28px] bg-biscuit">
            <FillImage
              image={{ url: article.coverImage.url, alt: article.coverImage.alt || "" }}
              sizes="(max-width: 1240px) 100vw, 1112px"
              priority
            />
          </div>
          {article.coverCaption ? (
            <figcaption className="mt-3 text-center text-[14px] text-muted-ink italic">
              {article.coverCaption}
            </figcaption>
          ) : null}
        </figure>
      ) : null}

      <article className="prose-luna mx-auto max-w-[720px] px-5 pb-[72px]">
        <Markdown source={article.content} />
        <ShareButtons title={article.title} url={url} />
      </article>

      <section className="mx-auto max-w-[720px] px-5 pb-24">
        <div data-reveal className="flex flex-col gap-4 rounded-[28px] bg-rubi p-10 text-crudo">
          <span className="script text-[34px] text-flamingo">learn it in person</span>
          <h2 className="display text-[44px] text-crudo">Practise it in one of our classes</h2>
          <p className="m-0 text-[16px] leading-normal text-crudo/90">
            Learn baking techniques hands-on, with step-by-step guidance, in our in-person classes at Villukuri.
          </p>
          <ButtonLink tone="flamingo" href="/classes" className="self-start">
            Explore Our Classes
          </ButtonLink>
        </div>
      </section>

      <Suspense fallback={null}>
        <RelatedArticles article={article} />
      </Suspense>
    </>
  );
}

/** Up to three other articles, same category first. */
async function RelatedArticles({ article }: { article: PublicArticle }) {
  const result = await attempt("related articles", getPublishedArticles);
  if (!result.ok) return null;
  const others = result.data.filter((item) => item.slug !== article.slug);
  const related = [
    ...others.filter((item) => item.category === article.category),
    ...others.filter((item) => item.category !== article.category),
  ].slice(0, 3);
  if (related.length === 0) return null;

  return (
    <section className="border-t border-rubi/12 bg-white">
      <div className="wrap flex flex-col gap-8 pt-20 pb-24">
        <h2 data-reveal className="display text-[clamp(40px,4.6vw,56px)]">
          Related <em>articles</em>
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-7">
          {related.map((item, index) => (
            <JournalCard key={item.slug} article={toJournalSummary(item)} index={index} compact />
          ))}
        </div>
      </div>
    </section>
  );
}
