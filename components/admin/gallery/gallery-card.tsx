"use client";

import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

import { GALLERY_CATEGORIES, withCurrent, galleryCategoryLabel } from "@/lib/admin/categories";
import type { GalleryRecord } from "@/lib/admin/types";
import { AdminIcon } from "../admin-icon";
import { AdminImage } from "../ui/images";
import { Card, Chip } from "../ui/primitives";
import { btn, chipClass, inputClass } from "../ui/styles";
import { photoName } from "./gallery-data";

/** One photo in the gallery grid: caption, category, visibility, remove. */
export function GalleryCard({
  item,
  index,
  spot,
  saving,
  onSave,
  onRemove,
}: {
  item: GalleryRecord;
  index: number;
  /** 1-based homepage spot, or null when not on the homepage. */
  spot: number | null;
  saving: boolean;
  onSave: (patch: Partial<GalleryRecord>) => void;
  onRemove: () => void;
}) {
  const [caption, setCaption] = useState(item.caption);
  const name = photoName(item);
  const hidden = !item.isVisibleOnGallery;

  function commitCaption() {
    if (caption.trim() !== item.caption) {
      onSave({
        caption: caption.trim(),
        // Use the caption as the image description too, once there is one.
        image: caption.trim() ? { ...item.image, alt: caption.trim().slice(0, 200) } : item.image,
      });
    }
  }

  return (
    <Card className="overflow-hidden" >
      <div className="relative h-[130px] bg-[#F6E2D3]" aria-busy={saving}>
        <AdminImage
          src={item.image.url}
          alt={item.image.alt}
          className={`absolute inset-0 ${hidden ? "opacity-40" : ""}`}
        />
        <span className="absolute top-2 right-2 flex gap-1">
          <button
            type="button"
            className={cn(btn.icon, "size-7 bg-white hover:bg-white")}
            onClick={() => onSave({ isVisibleOnGallery: hidden })}
            disabled={saving}
            aria-pressed={!hidden}
            aria-label={hidden ? `Show photo ${index + 1} on the Gallery page` : `Hide photo ${index + 1} from the Gallery page`}
            title={hidden ? "Show on Gallery page" : "Hide from Gallery page"}
          >
            {hidden ? (
              <EyeOff size={14} color="#7A5A5E" aria-hidden="true" />
            ) : (
              <Eye size={14} color="#2A1215" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className={cn(btn.icon, "size-7 bg-white hover:bg-white")}
            onClick={onRemove}
            disabled={saving}
            aria-label={`Remove photo ${index + 1} (${name})`}
          >
            <AdminIcon name="trash" size={14} color="#B42318" />
          </button>
        </span>
        <span className="absolute bottom-2 left-2 flex flex-wrap gap-1">
          {spot ? <Chip tone="rubi" className="bg-white">Homepage spot {spot}</Chip> : null}
          {hidden ? <Chip tone="grey" className="bg-white">Hidden</Chip> : null}
          {!item.isLive || item.hasDraftChanges ? (
            <Chip tone="amber">Not live</Chip>
          ) : null}
        </span>
      </div>
      <div className="flex flex-col gap-2 p-3">
        <input
          className={cn(inputClass, "h-[34px] text-[13px]")}
          placeholder="Caption"
          aria-label={`Caption for photo ${index + 1}`}
          value={caption}
          maxLength={500}
          disabled={saving}
          onChange={(event) => setCaption(event.target.value)}
          onBlur={commitCaption}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
        />
        <select
          aria-label={`Category for photo ${index + 1}`}
          value={item.category}
          disabled={saving}
          onChange={(event) => onSave({ category: event.target.value })}
          className={cn(chipClass, "max-w-full cursor-pointer self-start border-0 bg-[#FBF2EA] pr-1 text-[#6B4A3A]")}
        >
          {withCurrent(GALLERY_CATEGORIES, item.category, galleryCategoryLabel(item.category)).map(
            (category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            )
          )}
        </select>
      </div>
    </Card>
  );
}
