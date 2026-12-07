/**
 * Large-screen scaling. Above 2048px wide the whole site (public pages and
 * admin) is scaled up with CSS `zoom`, so a QHD or 4K screen shows the same
 * balanced layout as a 1600–1920px desktop, only larger, instead of a narrow
 * 1240px column in a sea of empty space. Below 2048px nothing changes.
 *
 * The steps are set in app/globals.css (--site-zoom); keep both lists equal.
 */
export const ZOOM_STEPS = [
  { minWidth: 4400, zoom: 2.5 },
  { minWidth: 3300, zoom: 2 },
  { minWidth: 2800, zoom: 1.75 },
  { minWidth: 2400, zoom: 1.5 },
  { minWidth: 2048, zoom: 1.25 },
] as const;

/**
 * An image `sizes` value that stays sharp on zoomed screens. `sizes` is read
 * by the browser in real screen pixels, but a zoomed page draws a "460px"
 * image slot at 460 × zoom pixels, so the browser would pick a file that is
 * too small. A fixed pixel fallback gets one extra entry per zoom step;
 * values in vw are already right and are left alone.
 *
 *   zoomSizes("(max-width: 900px) 90vw, 460px")
 *   → "(min-width: 4400px) 1150px, …, (min-width: 2048px) 575px, (max-width: 900px) 90vw, 460px"
 */
export function zoomSizes(sizes: string): string {
  const fallback = sizes.split(",").pop()?.trim() ?? "";
  const match = /^(\d+(?:\.\d+)?)px$/.exec(fallback);
  if (!match) return sizes;
  const px = Number(match[1]);
  const steps = ZOOM_STEPS.map(
    ({ minWidth, zoom }) => `(min-width: ${minWidth}px) ${Math.round(px * zoom)}px`
  );
  return [...steps, sizes].join(", ");
}
