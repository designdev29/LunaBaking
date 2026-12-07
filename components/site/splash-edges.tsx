"use client";

import { useEffect, useRef } from "react";

/**
 * Side strips on screens wider than the 16:10 splash video. The video's
 * pattern away from the centre (grid: 20 columns, scallops: 24) repeats every
 * quarter of its width, so the strips copy one plain quarter-wide band from
 * each side of the current frame, over and over, out to the screen edge. The
 * bands stay clear of the centred logo and text. The strips also cover the
 * video's outermost columns, which globals.css trims (they are lighter).
 *
 * The canvas is rendered without width/height, the same on the server and
 * the client; its backing size is set only after hydration (useEffect),
 * from its CSS size, on every frame, so resizing the window just works.
 * Until then globals.css fills the strips with the video's opening pink.
 */
const PINK = "rgb(255 197 199)";
const TRIM = 4; // video pixels trimmed each side, as in globals.css

function drawEdges(video: HTMLVideoElement, canvas: HTMLCanvasElement) {
  const box = canvas.getBoundingClientRect();
  const rect = video.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const width = Math.round(box.width * dpr);
  const height = Math.round(box.height * dpr);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const context = canvas.getContext("2d");
  if (!context) return;
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.clearRect(0, 0, box.width, box.height);

  const left = rect.left - box.left;
  const right = rect.right - box.left;
  if (left <= 0 && right >= box.width) return; // the video covers the width
  const top = rect.top - box.top;
  const trim = TRIM * (rect.width / (video.videoWidth || 1920));

  if (video.readyState < 2 || !video.videoWidth) {
    // Before the first frame, match the video's pink background.
    context.fillStyle = PINK;
    context.fillRect(0, top, Math.max(0, left + trim), rect.height);
    context.fillRect(right - trim, top, Math.max(0, box.width - right + trim), rect.height);
    return;
  }

  const sourceW = video.videoWidth;
  const sourceH = video.videoHeight;
  const period = sourceW / 4; // repeat length of the edge pattern
  const scale = rect.width / sourceW;
  const bandStart = sourceW / 20;
  const bands = [
    { from: bandStart, clipX: 0, clipW: left + trim, step: -1 },
    { from: sourceW - bandStart - period, clipX: right - trim, clipW: box.width - right + trim, step: 1 },
  ];
  for (const band of bands) {
    if (band.clipW <= 0) continue;
    context.save();
    context.beginPath();
    context.rect(band.clipX, top, band.clipW, rect.height);
    context.clip();
    // Each copy sits a whole number of periods from where the band is in the
    // video, so the pattern continues without a seam.
    for (let k = 1; k < 50; k++) {
      const x = left + (band.from + band.step * k * period) * scale;
      if (band.step < 0 ? x + period * scale <= 0 : x >= box.width) break;
      context.drawImage(video, band.from, 0, period, sourceH, x, top, period * scale, rect.height);
    }
    context.restore();
  }
}

export function SplashEdges() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = canvas?.parentElement?.querySelector("video");
    const root = document.documentElement;
    if (!canvas || !video || root.getAttribute("data-splash") !== "on") return;

    // From here the canvas draws the strips (the CSS pink fill stops).
    canvas.dataset.drawing = "";
    let frame = 0;
    const paint = () => {
      if (root.getAttribute("data-splash") !== "on") return; // splash over
      drawEdges(video, canvas);
      frame = window.requestAnimationFrame(paint);
    };
    paint();
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return <canvas ref={canvasRef} className="luna-splash-edges" />;
}
