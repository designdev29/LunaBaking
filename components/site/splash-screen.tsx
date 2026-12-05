import { SplashPlayer } from "@/components/site/splash-player";

const splashInitScript = `
(function () {
  try {
    var reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    var alreadyPlayed = sessionStorage.getItem("luna-splash-played");

    if (!reducedMotion && !alreadyPlayed) {
      sessionStorage.setItem("luna-splash-played", "true");
      document.documentElement.setAttribute("data-splash", "on");
    }
  } catch (error) {
    // If browser storage is unavailable, show the website normally.
  }
})();
`;

export function SplashScreen() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: splashInitScript }} />
      <SplashPlayer />
    </>
  );
}