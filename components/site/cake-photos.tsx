"use client";

import Image from "next/image";
import { useState } from "react";

import type { PublicImage } from "@/lib/public/types";

import { CurlyArrow } from "./icons";
import { zoomSizes } from "@/lib/zoom";

const optimisable = (url: string) => url.startsWith("/") || url.startsWith("https://res.cloudinary.com/");

/**
 * Circular main photo with thumbnail picker and the optional handwritten
 * notes (CakeDetail.dc.html). An empty note is left out with its arrow.
 */
export function CakePhotos({
  images,
  name,
  noteLeft = "",
  noteRight = "",
}: {
  images: PublicImage[];
  name: string;
  noteLeft?: string;
  noteRight?: string;
}) {
  const [selected, setSelected] = useState(0);
  const current = images[selected] ?? images[0];
  if (!current) return null;

  return (
    <>
      <div className="relative px-[clamp(28px,6vw,72px)] pt-12 pb-6">
        <div className="relative aspect-square overflow-hidden rounded-full border-[clamp(8px,1.2vw,12px)] border-flamingo bg-biscuit">
          <Image
            src={current.url}
            alt={current.alt || name}
            fill
            priority
            sizes={zoomSizes("(max-width: 900px) 85vw, 520px")}
            unoptimized={!optimisable(current.url)}
            className="object-cover"
          />
        </div>
        {noteLeft ? (
          <div className="absolute top-[10%] left-0 flex max-w-[46%] flex-col items-start">
            <span className="script text-[clamp(20px,2.2vw,26px)] [overflow-wrap:anywhere]">{noteLeft}</span>
            <CurlyArrow className="ml-6 w-[clamp(40px,4vw,56px)]" />
          </div>
        ) : null}
        {noteRight ? (
          <div className="absolute right-0 bottom-[16%] flex max-w-[46%] flex-col items-end">
            <CurlyArrow flip className="mr-6 w-[clamp(40px,4vw,56px)]" />
            <span className="script text-right text-[clamp(20px,2.2vw,26px)] [overflow-wrap:anywhere]">
              {noteRight}
            </span>
          </div>
        ) : null}
      </div>
      {images.length > 1 ? (
        <div role="group" aria-label="Cake photos" className="flex flex-wrap justify-center gap-3">
          {images.map((image, index) => (
            <button
              key={`${image.url}-${index}`}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`Show photo ${index + 1} of ${images.length}`}
              aria-pressed={index === selected}
              className={`relative size-[clamp(64px,9vw,84px)] cursor-pointer overflow-hidden rounded-[18px] border-[3px] bg-biscuit p-0 ${
                index === selected ? "border-rubi" : "border-transparent"
              }`}
            >
              <Image
                src={image.url}
                alt=""
                fill
                sizes={zoomSizes("84px")}
                unoptimized={!optimisable(image.url)}
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </>
  );
}
