
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function SplashPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);

  const finishSplash = useCallback(() => {
    const splash = document.querySelector(".luna-splash");

    if (!document.documentElement.hasAttribute("data-splash")) return;

    splash?.classList.add("is-leaving");

    window.setTimeout(() => {
      document.documentElement.removeAttribute("data-splash");
      setActive(false);
    }, 650);
  }, []);

  useEffect(() => {
    if (document.documentElement.hasAttribute("data-splash")) {
      setActive(true);
    }
  }, []);

  useEffect(() => {
    if (!active) return;

    const video = videoRef.current;
    if (!video) {
      finishSplash();
      return;
    }

    let started = false;

    const startTimeout = window.setTimeout(() => {
      if (!started) finishSplash();
    }, 3000);

    const maxTimeout = window.setTimeout(finishSplash, 10000);

    const handlePlaying = () => {
      started = true;
      window.clearTimeout(startTimeout);
    };

    video.addEventListener("playing", handlePlaying);
    video.addEventListener("error", finishSplash);

    video.play().catch(finishSplash);

    return () => {
      window.clearTimeout(startTimeout);
      window.clearTimeout(maxTimeout);
      video.removeEventListener("playing", handlePlaying);
      video.removeEventListener("error", finishSplash);
    };
  }, [active, finishSplash]);

  if (!active) return null;

  return (
    <div className="luna-splash" aria-hidden="true">
      <video
        ref={videoRef}
        className="luna-splash-video"
        src="/splash/luna-shutter-opening.mp4"
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={finishSplash}
      />
    </div>
  );
}
