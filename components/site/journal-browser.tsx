"use client";

import { useRef, useState } from "react";

import { JournalCard, type JournalSummary } from "./cards";

/** Articles shown before "Load more articles". */
const INITIAL_COUNT = 6;

/** "Recent articles": category chips and "Load more" (Journal.dc.html). */
export function JournalBrowser({
  articles,
  categories,
}: {
  articles: JournalSummary[];
  categories: string[];
}) {
  const [category, setCategory] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const grid = useRef<HTMLDivElement>(null);

  const matches = category ? articles.filter((article) => article.category === category) : articles;
  const shown = showAll ? matches : matches.slice(0, INITIAL_COUNT);

  function loadMore() {
    setShowAll(true);
    // Move keyboard focus to the first newly shown article.
    requestAnimationFrame(() => grid.current?.querySelectorAll("a")[INITIAL_COUNT]?.focus());
  }

  return (
    <>
      <h2 className="display text-[clamp(40px,4.6vw,60px)]">
        Recent <em>articles</em>
      </h2>

      {categories.length > 1 ? (
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {[null, ...categories].map((value) => (
            <button
              key={value ?? "all"}
              type="button"
              className="chip"
              aria-pressed={value === category}
              onClick={() => {
                setCategory(value);
                setShowAll(false);
              }}
            >
              {value ?? "All"}
            </button>
          ))}
        </div>
      ) : null}

      <div ref={grid} className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-x-7 gap-y-12">
        {shown.map((article, index) => (
          <JournalCard key={article.slug} article={article} index={index} />
        ))}
      </div>

      {matches.length > shown.length ? (
        <button type="button" className="btn btn-outline mt-4 self-center" onClick={loadMore}>
          Load more articles
        </button>
      ) : null}
    </>
  );
}
