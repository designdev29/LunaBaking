"use client";

import { useState } from "react";

const pill =
  "inline-flex min-h-[42px] cursor-pointer items-center rounded-full border-[1.5px] border-rubi bg-transparent px-[18px] text-[14px] text-rubi no-underline hover:bg-blush";

/** Share row at the end of an article (Article.dc.html). */
export function ShareButtons({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href || url);
      setCopied("done");
    } catch {
      setCopied("failed");
    }
    window.setTimeout(() => setCopied("idle"), 2500);
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5 border-t-[1.5px] border-dashed border-rubi/35 pt-6 text-[14px]">
      <span className="font-semibold text-merlot">Share</span>
      <a
        className={pill}
        href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        WhatsApp
      </a>
      <a
        className={pill}
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        Facebook
      </a>
      <button type="button" className={pill} onClick={() => void copy()}>
        {copied === "done" ? "Link copied" : copied === "failed" ? "Couldn't copy" : "Copy link"}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied === "done" ? "Link copied to clipboard" : ""}
      </span>
    </div>
  );
}
