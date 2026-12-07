"use client";

import Link from "next/link";
import { useState } from "react";

import { PRICE_ON_ENQUIRY } from "@/lib/cake-rules";
import type { Cake } from "@/lib/public/cakes";
import { cakeOrderMessage, waLink } from "@/lib/public/contact";
import { cn } from "@/lib/utils";

import { FillImage, Starburst } from "./primitives";

const tileTone = (index: number) => (index % 2 ? "bg-blush" : "bg-flamingo");

/** Cake Shop card (Cake.pdf): circular photo on a pink tile, details and a WhatsApp order button. */
function CakeCard({ cake, index, whatsappNumber }: { cake: Cake; index: number; whatsappNumber: string }) {
  const href = `/cakes/${cake.slug}`;
  return (
    <article data-reveal className="flex min-w-0 flex-col gap-3">
      <div className={cn("relative rounded-[28px] p-[clamp(16px,2vw,24px)]", tileTone(index))}>
        <Link href={href} tabIndex={-1} aria-hidden="true" className="block">
          <div className="relative mx-auto aspect-square w-[88%] overflow-hidden rounded-full bg-biscuit">
            <FillImage image={cake.images[0]} sizes="(max-width: 720px) 80vw, 320px" />
          </div>
        </Link>
        {cake.isFeatured ? (
          <Starburst className="absolute -top-3 -right-3 size-[72px] rotate-[8deg]">
            <span className="font-serif text-[15px] text-crudo">Featured</span>
          </Starburst>
        ) : null}
      </div>
      {cake.category ? (
        <p className="m-0 mt-1 text-[11px] font-semibold tracking-[0.18em] break-words text-rubi uppercase">
          {cake.category}
        </p>
      ) : null}
      <h3 className="display text-[clamp(28px,2.6vw,32px)] [overflow-wrap:anywhere]">
        <Link href={href} className="text-rubi no-underline hover:underline">
          {cake.name}
        </Link>
      </h3>
      <p className="m-0 text-[14px] leading-normal text-muted-ink [overflow-wrap:anywhere]">{cake.shortDescription}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t-[1.5px] border-dashed border-rubi/35 pt-3.5">
        <span className="min-w-0 text-[13px] font-medium break-words text-merlot">
          {cake.price || PRICE_ON_ENQUIRY}
        </span>
        <a
          href={waLink(whatsappNumber, cakeOrderMessage(cake.name))}
          target="_blank"
          rel="noopener noreferrer"
          className="btn min-h-11 px-4 text-[13px]"
          aria-label={`Order ${cake.name} on WhatsApp`}
        >
          Order on WhatsApp
        </a>
      </div>
    </article>
  );
}

/** "Explore Our Cakes": category chips and the cake grid. */
export function CakeBrowser({
  cakes,
  categories,
  whatsappNumber,
}: {
  cakes: Cake[];
  categories: string[];
  whatsappNumber: string;
}) {
  const [category, setCategory] = useState<string | null>(null);
  const shown = category ? cakes.filter((cake) => cake.category === category) : cakes;

  return (
    <>
      {categories.length > 0 ? (
        <div role="group" aria-label="Filter cakes by category" className="flex flex-wrap gap-2">
          {[null, ...categories].map((value) => (
            <button
              key={value ?? "all"}
              type="button"
              className="chip"
              aria-pressed={value === category}
              onClick={() => setCategory(value)}
            >
              {value ?? "All cakes"}
            </button>
          ))}
        </div>
      ) : null}
      <p className="sr-only" aria-live="polite">
        {category ? `Showing ${shown.length} ${category} cake${shown.length === 1 ? "" : "s"}` : ""}
      </p>
      <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-x-7 gap-y-14">
        {shown.map((cake, index) => (
          <CakeCard key={cake.id} cake={cake} index={index} whatsappNumber={whatsappNumber} />
        ))}
      </div>
    </>
  );
}
