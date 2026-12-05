"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Shown when a public page fails to load (e.g. the database is unavailable). */
export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="wrap flex flex-col items-center gap-5 py-28 text-center">
      <span className="script text-[44px]">oh, crumbs</span>
      <h1 className="display text-[clamp(48px,7vw,96px)]">
        This page didn&apos;t <em>rise.</em>
      </h1>
      <p className="lede max-w-[560px]">
        Something went wrong while loading this page. Please try again in a moment — or call or WhatsApp us and we
        will help straight away.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" className="btn" onClick={() => retry()}>
          Try again
        </button>
        <Link href="/" className="btn btn-outline">
          Back to the homepage
        </Link>
      </div>
    </section>
  );
}
