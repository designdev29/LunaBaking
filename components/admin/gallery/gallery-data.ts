import { galleryCategoryLabel } from "@/lib/admin/categories";
import type { GalleryContent, GalleryRecord } from "@/lib/admin/types";

/**
 * Homepage gallery spots from Admin.dc.html. The shapes are fixed by the
 * homepage design; the backend stores only which photos are on the
 * homepage (isVisibleOnHomepage) and their order (displayOrder), so spot N
 * shows the N-th homepage photo.
 */
export const SPOT_SHAPES = ["tall", "square", "arch", "square", "tall", "arch", "square", "square"] as const;
export type SpotShape = (typeof SPOT_SHAPES)[number];

export const SHAPE_LABEL: Record<SpotShape, string> = {
  tall: "Tall",
  square: "Square",
  arch: "Arch",
};

/** Homepage photos in spot order (index = spot - 1), padded with null. */
export function spotsFrom(items: GalleryRecord[]): (GalleryRecord | null)[] {
  const onHomepage = items
    .filter((item) => item.isVisibleOnHomepage)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .slice(0, SPOT_SHAPES.length);
  return SPOT_SHAPES.map((_, index) => onHomepage[index] ?? null);
}

/** Readable name for a photo in selects and labels. */
export function photoName(item: GalleryRecord): string {
  return (
    item.caption.trim() ||
    item.title.trim() ||
    item.image.alt.trim() ||
    `${galleryCategoryLabel(item.category)} photo`
  );
}

/** Content body for PUT /api/admin/gallery/{id} (alt text is required). */
export function galleryPayload(item: GalleryRecord): GalleryContent {
  const alt =
    item.image.alt.trim() ||
    item.caption.trim() ||
    item.title.trim() ||
    `${galleryCategoryLabel(item.category)} photo`;
  return {
    title: item.title,
    caption: item.caption,
    category: item.category,
    image: { ...item.image, alt: alt.slice(0, 200) },
    isVisibleOnGallery: item.isVisibleOnGallery,
    isVisibleOnHomepage: item.isVisibleOnHomepage,
    displayOrder: item.displayOrder,
  };
}

/**
 * Applies "put photo `photoId` in spot `spot`" (or clears the spot when
 * photoId is null) and returns the photos whose homepage flag or order
 * changed. Spots are compacted because only the order is stored.
 */
export function assignSpot(
  items: GalleryRecord[],
  spot: number,
  photoId: string | null
): GalleryRecord[] {
  const spots = spotsFrom(items).map((item) => item?.id ?? null);
  const from = photoId ? spots.indexOf(photoId) : -1;
  if (from >= 0) {
    [spots[spot], spots[from]] = [spots[from], spots[spot]];
  } else {
    spots[spot] = photoId;
  }
  const ordered = spots.filter((id): id is string => id !== null);

  return items.flatMap((item) => {
    const position = ordered.indexOf(item.id);
    const next =
      position >= 0
        ? { ...item, isVisibleOnHomepage: true, displayOrder: position }
        : { ...item, isVisibleOnHomepage: false };
    return next.isVisibleOnHomepage !== item.isVisibleOnHomepage ||
      next.displayOrder !== item.displayOrder
      ? [next]
      : [];
  });
}
