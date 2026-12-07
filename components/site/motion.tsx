import { ViewTransition, type ReactNode } from "react";

import { PageFrame } from "./page-frame";

/* ------------------------------------------------------------------ */
/* Page transitions                                                    */
/* ------------------------------------------------------------------ */

/**
 * Wraps a page in the template.tsx files of the public site. Next.js runs
 * every navigation (links, back and forward) as a React transition, and a
 * template remounts when its segment changes, so React animates the old
 * page out and the new one in with the browser's View Transitions API:
 * "luna-page-out" / "luna-page-in" in globals.css. The browser keeps the
 * old page on screen until the new one is ready, so there is no blank frame
 * and no added wait. Nothing runs on first load or refresh (that is not a
 * transition), so the splash screen is untouched. Browsers without view
 * transitions simply switch pages, as before. Back and Forward are handled
 * by PageFrame (no view transition runs for them).
 *
 * Most pages stream their content: the new page arrives with skeletons, and
 * React holds the real content back until the page has faded in (no commit
 * can land during a view transition). PageFrame fades that content in. It
 * must not be another view transition: each one would hold back the next
 * piece of content in turn.
 *
 * Templates: app/(site)/template.tsx (between sections) and the classes,
 * cakes and journal templates (between items of the same section).
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="luna-page-in" exit="luna-page-out" default="none">
      <PageFrame>{children}</PageFrame>
    </ViewTransition>
  );
}

/* ------------------------------------------------------------------ */
/* Scroll reveals                                                      */
/* ------------------------------------------------------------------ */

/**
 * Elements marked `data-reveal` fade up into place the first time they
 * scroll into view; cards that arrive together appear one after another.
 * `data-reveal="fade"` (photos) fades without moving.
 *
 * A small inline script rather than a React component, so it starts while
 * the page is still loading, works the same for streamed content and after
 * client navigation, and never waits for hydration. It changes no attribute
 * React renders (the animation runs through element.animate(), which leaves
 * the markup alone), so hydration always matches.
 *
 * Content is only hidden once the script has set <html data-reveals>, which
 * it does last, after everything it needs is known to work: without
 * JavaScript, with reduced motion, in old browsers or when printing, every
 * element is simply shown.
 */
const revealScript = `
(function () {
  if (window.__lunaRevealOn) return;
  try {
    if (!("IntersectionObserver" in window) || !("MutationObserver" in window)) return;
    if (!Element.prototype.animate) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  } catch (e) { return; }
  window.__lunaRevealOn = true;

  var root = document.documentElement;
  var EASE = "cubic-bezier(0.22, 0.61, 0.36, 1)";
  var STEP = 90, MAX_STEPS = 5;
  var FRAMES = {
    up: [{ opacity: 0, translate: "0 18px" }, { opacity: 1, translate: "0 0" }],
    fade: [{ opacity: 0 }, { opacity: 1 }]
  };

  // During the opening splash, wait until it starts to fade.
  function splashWait() {
    if (root.getAttribute("data-splash") !== "on") return 0;
    var start = window.__lunaSplashStart || Date.now();
    return Math.max(0, start + 4100 - Date.now());
  }

  function reveal(entries) {
    var shown = [];
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].isIntersecting) {
        shown.push(entries[i].target);
        entries[i].target.__lunaReveal = "done";
        io.unobserve(entries[i].target);
      }
    }
    // Page order, so cards arriving together appear left to right.
    shown.sort(function (a, b) {
      return a.compareDocumentPosition(b) & 4 ? -1 : 1;
    });
    var wait = splashWait();
    for (var j = 0; j < shown.length; j++) {
      var el = shown[j];
      try {
        el.animate(FRAMES[el.getAttribute("data-reveal") === "fade" ? "fade" : "up"], {
          duration: 700,
          delay: wait + Math.min(j, MAX_STEPS) * STEP,
          easing: EASE,
          fill: "both"
        });
      } catch (e) {
        el.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 1, fill: "forwards" });
      }
    }
  }

  var io = new IntersectionObserver(reveal, { rootMargin: "0px 0px -8% 0px" });

  function each(node, fn) {
    if (node.nodeType !== 1) return;
    if (node.hasAttribute("data-reveal")) fn(node);
    var inner = node.querySelectorAll("[data-reveal]");
    for (var i = 0; i < inner.length; i++) fn(inner[i]);
  }
  // A node React moves (keyed lists) is removed and added again: it keeps
  // its animation if it was revealed, and is watched again if not.
  function watch(el) {
    if (el.__lunaReveal) return;
    el.__lunaReveal = "watching";
    io.observe(el);
  }
  function forget(el) {
    if (el.__lunaReveal !== "watching") return;
    el.__lunaReveal = undefined;
    io.unobserve(el);
  }

  // New content (streamed sections, client navigation, filters) is picked
  // up as it is added; removed content stops being watched.
  new MutationObserver(function (records) {
    for (var i = 0; i < records.length; i++) {
      var added = records[i].addedNodes, removed = records[i].removedNodes;
      for (var a = 0; a < added.length; a++) each(added[a], watch);
      for (var r = 0; r < removed.length; r++) each(removed[r], forget);
    }
  }).observe(root, { childList: true, subtree: true });
  each(root, watch);

  root.setAttribute("data-reveals", "");
})();
`;

/** Rendered once, in the public site layout, before the page content. */
export function ScrollReveal() {
  return <script dangerouslySetInnerHTML={{ __html: revealScript }} />;
}
