"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { zoomSizes } from "@/lib/zoom";

export type GalleryPhoto = {
  id: string;
  url: string;
  alt: string;
  title: string;
  category: string;
  categoryLabel: string;
};

export type GalleryCategory = { value: string; label: string; slug: string };

/** Row spans from Gallery.dc.html, repeated down the grid. */
const ROWS = [2, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1];
const TONES = ["bg-flamingo", "bg-biscuit", "bg-blush"];

const optimisable = (url: string) => url.startsWith("/") || url.startsWith("https://res.cloudinary.com/");

/**
 * Gallery grid with category chips and an image viewer (Gallery.dc.html).
 * The chosen category is kept in the address (?category=) so it can be
 * shared and survives a reload.
 */
export function GalleryBrowser({
  photos,
  categories,
  initialCategory,
}: {
  photos: GalleryPhoto[];
  categories: GalleryCategory[];
  initialCategory: string | null;
}) {
  const [category, setCategory] = useState<string | null>(
    categories.some((item) => item.value === initialCategory) ? initialCategory : null
  );
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const shown = category ? photos.filter((photo) => photo.category === category) : photos;
  const current = openIndex === null ? null : shown[openIndex] ?? null;

  function pick(value: string | null) {
    setCategory(value);
    setOpenIndex(null);
    const slug = categories.find((item) => item.value === value)?.slug;
    const url = new URL(window.location.href);
    if (slug) url.searchParams.set("category", slug);
    else url.searchParams.delete("category");
    window.history.replaceState(window.history.state, "", url);
  }

  const step = useCallback(
    (delta: number) =>
      setOpenIndex((index) => (index === null ? null : (index + delta + shown.length) % shown.length)),
    [shown.length]
  );

  // Open the native modal dialog once it is in the DOM (focus trap + Esc).
  const attachDialog = useCallback((node: HTMLDialogElement | null) => {
    dialogRef.current = node;
    if (node && !node.open) node.showModal();
  }, []);

  const chips = [{ value: null, label: "All", slug: "" }, ...categories];

  return (
    <>
      <div
        role="group"
        aria-label="Filter gallery"
        className="flex flex-wrap gap-2 border-b-[1.5px] border-dashed border-rubi/35 pb-6"
      >
        {chips.map((chip) => (
          <button
            key={chip.label}
            type="button"
            className="chip"
            aria-pressed={chip.value === category}
            onClick={() => pick(chip.value)}
          >
            {chip.label}
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "photo" : "photos"} shown
      </p>

      <ul className="m-0 grid list-none auto-rows-[220px] grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))] gap-4 p-0 [grid-auto-flow:dense]">
        {shown.map((photo, index) => {
          const rows = ROWS[index % ROWS.length];
          return (
            <li key={photo.id} data-reveal="fade" className={rows === 2 ? "row-span-2" : undefined}>
              <button
                type="button"
                onClick={() => setOpenIndex(index)}
                aria-label={`Open image: ${photo.title}`}
                className={cn(
                  "relative block size-full cursor-zoom-in overflow-hidden border-0 p-0",
                  TONES[index % TONES.length],
                  rows === 2 && index % 2 ? "rounded-[999px_999px_20px_20px]" : "rounded-[20px]"
                )}
              >
                <Image
                  src={photo.url}
                  alt={photo.alt}
                  fill
                  sizes={zoomSizes("(max-width: 600px) 100vw, (max-width: 1100px) 33vw, 260px")}
                  // The first rows (incl. the tall second-row tile on tablets) are above the fold.
                  loading={index < 6 ? "eager" : "lazy"}
                  unoptimized={!optimisable(photo.url)}
                  className="object-cover transition-transform duration-300 hover:scale-[1.03]"
                />
                <span className="absolute bottom-3 left-3 rounded-[4px] bg-crudo px-2.5 py-1.5 text-left text-[11px] font-semibold text-rubi">
                  {photo.categoryLabel}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {shown.length === 0 ? (
        <p className="lede mx-auto text-center">No photos in this category yet.</p>
      ) : null}

      {current ? (
        <dialog
          ref={attachDialog}
          className="lightbox m-auto w-[min(calc(100%-32px),980px)] max-w-none border-0 bg-transparent p-0 text-crudo"
          aria-label="Image viewer"
          onClose={() => setOpenIndex(null)}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") step(1);
            if (event.key === "ArrowLeft") step(-1);
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) dialogRef.current?.close();
          }}
        >
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold tracking-[0.14em] text-flamingo uppercase">
                {current.categoryLabel}
              </span>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close image viewer"
                className="size-12 cursor-pointer rounded-full border-[1.5px] border-crudo bg-transparent text-[22px] text-crudo"
              >
                ×
              </button>
            </div>
            <div className="relative h-[min(70vh,620px)] overflow-hidden rounded-[20px] bg-lightbox">
              <Image
                src={current.url}
                alt={current.alt}
                fill
                sizes={zoomSizes("(max-width: 1000px) 100vw, 980px")}
                loading="eager"
                unoptimized={!optimisable(current.url)}
                className="object-contain"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => step(-1)}
                disabled={shown.length < 2}
                className="min-h-12 cursor-pointer rounded-full border-[1.5px] border-crudo bg-transparent px-[22px] text-crudo disabled:opacity-40"
              >
                ← Previous
              </button>
              <span className="text-center font-serif text-[26px]">{current.title}</span>
              <button
                type="button"
                onClick={() => step(1)}
                disabled={shown.length < 2}
                className="min-h-12 cursor-pointer rounded-full border-[1.5px] border-crudo bg-transparent px-[22px] text-crudo disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          </div>
        </dialog>
      ) : null}
    </>
  );
}
