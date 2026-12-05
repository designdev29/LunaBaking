"use client";

import { cn } from "@/lib/utils";
import { useId } from "react";

import { galleryCategoryLabel } from "@/lib/admin/categories";
import type { GalleryRecord } from "@/lib/admin/types";
import { AdminIcon } from "../admin-icon";
import { SelectField } from "../ui/field";
import { AdminImage } from "../ui/images";
import { Card, CardHeader, Chip } from "../ui/primitives";
import { btn, helpClass, labelClass } from "../ui/styles";
import { SHAPE_LABEL, SPOT_SHAPES, photoName, type SpotShape } from "./gallery-data";

const SPOT_RADIUS: Record<SpotShape, string> = {
  tall: "rounded-lg",
  square: "rounded-lg",
  arch: "rounded-t-full rounded-b-lg",
};

const PREVIEW_RADIUS: Record<SpotShape, string> = {
  tall: "rounded-[14px]",
  square: "rounded-[14px]",
  arch: "rounded-t-full rounded-b-[14px]",
};

/** "Homepage gallery layout" card from Admin.dc.html. */
export function HomepageLayout({
  items,
  spots,
  selected,
  busy,
  onSelect,
  onAssign,
}: {
  items: GalleryRecord[];
  spots: (GalleryRecord | null)[];
  selected: number;
  busy: boolean;
  onSelect: (spot: number) => void;
  onAssign: (spot: number, photoId: string | null) => void;
}) {
  const shape = SPOT_SHAPES[selected];
  const current = spots[selected];
  const legendId = useId();

  return (
    <Card>
      <CardHeader
        title="Homepage gallery layout"
        description="The shapes are fixed so the homepage always looks balanced. Pick a spot, then choose its photo."
        actions={
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(btn.secondary, "h-[34px] text-[13px]")}
          >
            View on homepage
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        }
      />
      <div className="flex flex-wrap items-start gap-8 p-5 sm:p-6">
        <div className="flex min-w-0 flex-[1.4_1_340px] flex-col gap-2.5">
          <span className={labelClass}>Spots on the homepage</span>
          <div
            role="group"
            aria-label="Homepage gallery spots"
            aria-describedby={legendId}
            aria-busy={busy}
            className="grid grid-flow-row-dense auto-rows-[74px] grid-cols-4 gap-2 rounded-xl border border-[#ECE2D9] bg-[#FBF7F2] p-3"
          >
            {SPOT_SHAPES.map((spotShape, index) => {
              const item = spots[index];
              const isSelected = index === selected;
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => onSelect(index)}
                  aria-pressed={isSelected}
                  aria-label={`Spot ${index + 1}, ${SHAPE_LABEL[spotShape]}: ${
                    item ? photoName(item) : "empty"
                  }`}
                  className={`relative cursor-pointer overflow-hidden border-0 bg-[#F6E2D3] p-0 ${
                    SPOT_RADIUS[spotShape]
                  } ${spotShape === "square" ? "row-span-1" : "row-span-2"} ${
                    isSelected ? "outline-3 outline-offset-2 outline-[#7E0F0D]" : ""
                  }`}
                >
                  {item ? (
                    <AdminImage src={item.image.url} alt="" />
                  ) : (
                    <span className="flex size-full items-center justify-center">
                      <AdminIcon name="plus" size={18} color="#A0767A" />
                    </span>
                  )}
                  <span className="absolute top-1.5 left-1.5 flex size-5 items-center justify-center rounded-full bg-white text-[11px] font-semibold text-[#2A1215]">
                    {index + 1}
                  </span>
                </button>
              );
            })}
          </div>
          <div id={legendId} className="flex flex-wrap gap-4 text-[12px] text-[#7A5A5E]">
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 rounded-[2px] border-[1.5px] border-[#7A5A5E]" />
              Square
            </span>
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="h-3.5 w-2 rounded-[2px] border-[1.5px] border-[#7A5A5E]" />
              Tall
            </span>
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="h-3.5 w-2 rounded-t-md rounded-b-[2px] border-[1.5px] border-[#7A5A5E]" />
              Arch
            </span>
          </div>
        </div>

        <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-[18px] rounded-xl border border-[#ECE2D9] p-5">
          <div className="flex items-center justify-between">
            <strong className="text-[15px]">Spot {selected + 1}</strong>
            <Chip tone="rubi">{SHAPE_LABEL[shape]} · fixed</Chip>
          </div>
          <div className="flex justify-center rounded-[10px] bg-[#FBF7F2] p-3">
            <div
              className={`w-[170px] overflow-hidden bg-[#F6E2D3] shadow-[0_8px_24px_rgba(42,18,21,0.12)] ${
                shape === "square" ? "h-[170px]" : "h-[280px]"
              } ${PREVIEW_RADIUS[shape]}`}
            >
              {current ? (
                <AdminImage src={current.image.url} alt={`Preview of ${photoName(current)}`} />
              ) : (
                <span className="flex size-full items-center justify-center px-4 text-center text-[12px] text-[#A0767A]">
                  No photo in this spot
                </span>
              )}
            </div>
          </div>
          <SelectField
            label="Photo"
            value={current?.id ?? ""}
            disabled={busy || items.length === 0}
            options={[
              { value: "", label: items.length === 0 ? "Upload photos first" : "Empty spot" },
              ...items.map((item) => ({
                value: item.id,
                label: `${photoName(item)} · ${galleryCategoryLabel(item.category)}`,
              })),
            ]}
            onChange={(event) => onAssign(selected, event.target.value || null)}
          />
          <p className={helpClass}>
            Photos fill the frame and are centred. Emptying a spot moves the
            following photos up one spot.
          </p>
        </div>
      </div>
    </Card>
  );
}
