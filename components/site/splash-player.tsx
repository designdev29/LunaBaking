import { SplashEdges } from "@/components/site/splash-edges";

/**
 * The opening splash, rendered in the server HTML, so it is on screen from
 * the very first paint: the inline script in splash-screen.tsx sets
 * <html data-splash="on"> before this markup is parsed, and globals.css shows
 * .luna-splash while that attribute is set. Nothing waits for React to load,
 * so the homepage never flashes first.
 *
 * Timing is the luna-splash-out animation in globals.css (shown for 4s, then
 * a 600ms fade; it runs off the main thread, so a busy page cannot delay it).
 * The script below the markup runs as soon as the browser parses it:
 *  - plays the video (muted, so autoplay is allowed);
 *  - removes data-splash (the page can scroll again) when that animation
 *    has faded the splash out;
 *  - ends the splash at once if the video cannot play (error, autoplay
 *    blocked), so visitors never wait on a blank screen.
 * It changes no attributes React renders, so hydration matches. The side
 * strips are drawn by <SplashEdges> once React has hydrated.
 *
 * preload="none": visits without the splash never download the video.
 */
const SPLASH_MS = 4000; // the luna-splash-out animation delay in globals.css
const FADE_MS = 650; // the fade (CSS animation and .is-leaving transition) takes 600ms

const playerScript = `
(function () {
  var root = document.documentElement;
  if (root.getAttribute("data-splash") !== "on") return;
  var splash = document.querySelector(".luna-splash");
  var video = splash && splash.querySelector("video");
  if (!video) { root.removeAttribute("data-splash"); return; }

  var removed = false;
  function remove() {
    if (removed) return;
    removed = true;
    root.removeAttribute("data-splash");
    try { video.pause(); } catch (e) {}
  }
  // Normal end: when the CSS animation has faded the splash out.
  splash.addEventListener("animationend", function (event) {
    if (event.animationName === "luna-splash-out") remove();
  });
  // Fallback if animations do not run: the hold time after the splash was
  // switched on (not after this script), plus the fade and a margin.
  var started = window.__lunaSplashStart || Date.now();
  setTimeout(remove, Math.max(0, ${SPLASH_MS} - (Date.now() - started)) + ${FADE_MS} + 500);

  // Early end (the video cannot play): fade out now.
  var leaving = false;
  function finish() {
    if (leaving) return;
    leaving = true;
    splash.classList.add("is-leaving");
    setTimeout(remove, ${FADE_MS});
  }

  video.muted = true;
  video.addEventListener("error", finish);
  try {
    var playing = video.play();
    if (playing && playing.catch) playing.catch(finish);
  } catch (e) {
    finish();
  }
})();
`;

export function SplashPlayer() {
  return (
    <>
      {/* The script below adds "is-leaving" if the video fails, possibly before React hydrates. */}
      <div className="luna-splash" aria-hidden="true" suppressHydrationWarning>
        <SplashEdges />
        <video
          className="luna-splash-video"
          src="/splash/luna-shutter-opening.mp4"
          muted
          playsInline
          preload="none"
        />
      </div>
      <script dangerouslySetInnerHTML={{ __html: playerScript }} />
    </>
  );
}
