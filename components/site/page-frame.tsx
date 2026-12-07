"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/* Timings as luna-page-in in globals.css. */
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const PAGE_IN_MS = 750;
const CONTENT_IN_MS = 500;
/** How long after a navigation streamed content is still faded in. */
const STREAM_WINDOW_MS = 4000;

let lastPopstate = -Infinity;
let lastFade = -Infinity;
let booted = false;
const fadedAt = new WeakMap<Node, number>();

if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    lastPopstate = performance.now();
  });
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The element PageTransition animates, with two jobs the view transition
 * cannot do:
 *
 * 1. Streamed content. A page arrives with skeletons where its content is
 *    still loading, and React only puts the content in once the page's view
 *    transition has finished. Without help it would replace the skeletons
 *    in a single frame. For a few seconds after a navigation, anything
 *    React adds to the page is faded in instead (element.animate(): not a
 *    new view transition, so nothing else is held back). Elements with
 *    data-reveal are left to the scroll reveals.
 *
 * 2. Back and Forward. React commits those at once (so the browser can
 *    restore the scroll position) and Next.js shows the kept page again
 *    instead of mounting a new one, so no view transition runs. The page is
 *    faded in the same way as luna-page-in.
 *
 * Neither runs on the first page load or a refresh (the splash and the
 * server-rendered page stay as they are), nor with reduced motion.
 */
export function PageFrame({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);

  // Runs when the page is mounted or shown again, before it is painted.
  useLayoutEffect(() => {
    const element = frame.current;
    // The frames rendered with the first page (hydration) do nothing.
    const firstLoad = !booted;
    queueMicrotask(() => {
      booted = true;
    });
    if (!element || firstLoad || !element.animate || reducedMotion()) return;

    // 2. Back / Forward: fade the page in (only one of nested frames).
    const event = typeof window.event === "object" ? window.event : undefined;
    const fromHistory = event?.type === "popstate" || performance.now() - lastPopstate < 500;
    if (fromHistory && performance.now() - lastFade > 100) {
      lastFade = performance.now();
      element.animate(
        [
          { opacity: 0, transform: "translateY(12px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: PAGE_IN_MS, easing: EASE }
      );
    }

    // 1. Streamed content arriving after the navigation.
    const shownAt = performance.now();
    const observer = new MutationObserver((records) => {
      if (performance.now() - shownAt > STREAM_WINDOW_MS) {
        observer.disconnect();
        return;
      }
      for (const record of records) {
        // Content React adds, or content it had kept hidden (display: none)
        // while the skeleton showed and now shows again.
        const nodes =
          record.type === "childList"
            ? [...record.addedNodes]
            : record.oldValue?.includes("display: none") && !(record.target as HTMLElement).style.display
              ? [record.target]
              : [];
        for (const node of nodes) {
          // Nested frames see the same change: fade it once.
          if (!(node instanceof HTMLElement) || performance.now() - (fadedAt.get(node) ?? -Infinity) < 100) continue;
          fadedAt.set(node, performance.now());
          if (node.hasAttribute("data-reveal")) continue;
          node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: CONTENT_IN_MS, easing: EASE });
        }
      }
    });
    observer.observe(element, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style"],
      attributeOldValue: true,
    });
    return () => observer.disconnect();
  }, []);

  return <div ref={frame}>{children}</div>;
}
