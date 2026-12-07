import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { articleMeta, toJournalSummary } from "@/components/site/cards";
import { JournalBrowser } from "@/components/site/journal-browser";
import { ButtonLink, Crumb, EmptyState, FillImage, LoadError, StampFrame, Tag } from "@/components/site/primitives";
import { CardGridSkeleton } from "@/components/site/skeletons";
import { BLOG_CATEGORIES } from "@/lib/admin/categories";
import { attempt, getPublishedArticles } from "@/lib/public/content";
import type { PublicArticle } from "@/lib/public/types";

export const metadata: Metadata = {
  title: { absolute: "Baking Journal | Tips, Techniques & Recipes | Luna Baking Academy" },
  description:
    "Baking knowledge, practical tips, ingredient insights and creative inspiration for beginners and home bakers, from Luna Baking Academy.",
  alternates: { canonical: "/journal" },
};

const TOPICS: Record<(typeof BLOG_CATEGORIES)[number], string> = {
  "Baking Basics": "Understand ingredients, measurements, equipment and essential baking techniques.",
  "Cake Baking & Decorating": "Explore cake preparation, frosting, finishing, decorating and presentation.",
  "Cookies & Brownies": "Discover baking tips, recipe variations and techniques for popular treats.",
  "Bread & Pizza": "Learn about dough preparation, kneading, proofing and baking methods.",
  "Chocolate Making": "Explore chocolate preparation, moulding, finishing and presentation.",
  "Festive Baking": "Find inspiration for seasonal cakes, cookies, gifting and celebration baking.",
  "Home Baking & Business": "Explore practical topics related to product preparation, packaging, presentation and pricing.",
};

/** Journal.dc.html — published articles only. */
export default function JournalPage() {
  return (
    <>
      <section className="wrap flex flex-col items-center gap-[18px] pt-12 pb-16 text-center">
        <Crumb items={[{ label: "Home", href: "/" }, { label: "Baking Journal" }]} />
        <h1 className="display text-[clamp(64px,10vw,140px)]">
          The Baking <em>Journal</em>
        </h1>
        <p className="script m-0 text-[clamp(26px,3vw,38px)]">Ideas, techniques and inspiration for every baking enthusiast.</p>
        <div className="mt-2 flex max-w-[720px] flex-col items-center gap-3">
          <p className="lede">Baking is a journey of learning, experimenting and discovering something new with every creation.</p>
          <p className="lede">
            The Luna Baking Journal brings together helpful baking knowledge, practical tips, ingredient insights and
            creative inspiration for beginners and passionate home bakers.
          </p>
          <p className="lede">
            Whether you are learning the basics or exploring a new baking speciality, find something useful for your
            next baking experience.
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <section className="wrap pb-20">
            <CardGridSkeleton />
          </section>
        }
      >
        <JournalContent />
      </Suspense>

      <section className="wrap flex flex-wrap gap-12 py-[104px]">
        <div data-reveal className="flex flex-[1_1_300px] flex-col gap-4">
          <p className="eyebrow">Browse by topic</p>
          <h2 className="display text-[clamp(40px,4.6vw,60px)]">
            Seven shelves of <em>baking knowledge</em>
          </h2>
        </div>
        <ul className="m-0 grid flex-[2_1_560px] list-none grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-x-10 p-0">
          {BLOG_CATEGORIES.map((topic) => (
            <li key={topic} data-reveal className="flex flex-col gap-1.5 border-b-[1.5px] border-dashed border-rubi/35 py-5">
              <strong className="font-serif text-[26px] font-normal text-rubi">{topic}</strong>
              <span className="text-[15px] leading-normal">{TOPICS[topic]}</span>
            </li>
          ))}
        </ul>
      </section>

      <section data-reveal className="wrap pb-[120px]">
        <StampFrame innerClassName="flex flex-col items-center gap-[18px] px-6 py-[clamp(40px,6vw,72px)] text-center">
          <h2 className="display text-[clamp(44px,6vw,80px)]">
            Keep learning. Keep <em>creating.</em>
          </h2>
          <p className="lede max-w-[560px]">
            Explore our baking classes to develop your practical skills and bring your baking ideas to life.
          </p>
          <ButtonLink href="/classes">Explore Our Classes</ButtonLink>
        </StampFrame>
      </section>
    </>
  );
}

async function JournalContent() {
  const result = await attempt("articles", getPublishedArticles);
  if (!result.ok) {
    return (
      <section className="wrap pb-20">
        <LoadError what="the journal" />
      </section>
    );
  }

  const articles = result.data;
  if (articles.length === 0) {
    return (
      <section className="wrap pb-20">
        <EmptyState title="Our first articles are on their way">
          The journal will share baking tips, techniques and ideas from the academy. Please check back soon.
        </EmptyState>
      </section>
    );
  }

  const featured = articles.find((article) => article.isFeatured) ?? articles[0];
  const recent = articles.filter((article) => article !== featured);
  const used = new Set(recent.map((article) => article.category));
  const categories = [
    ...BLOG_CATEGORIES.filter((category) => used.has(category)),
    ...[...used].filter((category) => !(BLOG_CATEGORIES as readonly string[]).includes(category)),
  ];

  return (
    <>
      <section className="wrap pb-20">
        <FeaturedArticle article={featured} />
      </section>
      {recent.length > 0 ? (
        <section className="border-y border-rubi/12 bg-white">
          <div className="wrap flex flex-col gap-8 pt-20 pb-24">
            <JournalBrowser articles={recent.map(toJournalSummary)} categories={categories} />
          </div>
        </section>
      ) : null}
    </>
  );
}

function FeaturedArticle({ article }: { article: PublicArticle }) {
  return (
    <Link
      href={`/journal/${article.slug}`}
      className="group flex flex-wrap items-center gap-10 rounded-[32px] bg-flamingo p-[clamp(24px,4vw,48px)] text-merlot no-underline"
    >
      <div className="relative aspect-[3/2] flex-[1.2_1_420px] overflow-hidden rounded-[22px] bg-biscuit">
        {article.coverImage ? (
          <FillImage
            image={{ url: article.coverImage.url, alt: article.coverImage.alt || "" }}
            sizes="(max-width: 900px) 90vw, 620px"
            priority
          />
        ) : null}
      </div>
      <div className="flex flex-[1_1_360px] flex-col gap-4">
        <Tag className="self-start px-3 py-[7px]">
          {article.isFeatured ? "Featured · " : "Latest · "}
          {article.category}
        </Tag>
        <h2 className="display text-[clamp(40px,4.4vw,60px)] ">{article.title}</h2>
        <p className="m-0 text-[16px] leading-normal">{article.excerpt}</p>
        <span className="text-[13px] text-merlot">{articleMeta(article, true)}</span>
        <span className="font-semibold text-rubi group-hover:underline">Read the article →</span>
      </div>
    </Link>
  );
}
