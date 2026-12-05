"use client";

import { useState } from "react";

import {
  adminApi,
  deleteImagesQuietly,
  errorMessage,
  uploadImage,
  validateImageFile,
} from "@/lib/admin/api-client";
import { GALLERY_CATEGORIES, galleryCategoryLabel } from "@/lib/admin/categories";
import type { GalleryRecord } from "@/lib/admin/types";
import { ConfirmDialog } from "../ui/dialogs";
import { SelectField } from "../ui/field";
import { DropZone, UploadError, altFromFileName } from "../ui/images";
import { Card, PageHeader } from "../ui/primitives";
import { helpClass } from "../ui/styles";
import { useAdminToast } from "../ui/toast";
import { GalleryCard } from "./gallery-card";
import { assignSpot, galleryPayload, photoName, spotsFrom } from "./gallery-data";
import { HomepageLayout } from "./homepage-layout";

/**
 * Gallery page. Every change is saved and published straight away
 * (PUT /api/admin/gallery/{id} then POST …/publish), matching the
 * reference's per-photo controls, which have no separate save step.
 */
export function GalleryManager({ initialItems }: { initialItems: GalleryRecord[] }) {
  const toast = useAdminToast();
  const [items, setItems] = useState(initialItems);
  const [uploadCategory, setUploadCategory] = useState(GALLERY_CATEGORIES[0].value);
  const [uploading, setUploading] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [savingIds, setSavingIds] = useState<ReadonlySet<string>>(new Set());
  const [selectedSpot, setSelectedSpot] = useState(0);
  const [removing, setRemoving] = useState<GalleryRecord | null>(null);
  const [removePending, setRemovePending] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);

  const spots = spotsFrom(items);

  function markSaving(ids: string[], saving: boolean) {
    setSavingIds((current) => {
      const next = new Set(current);
      for (const id of ids) {
        if (saving) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }

  /** Saves and publishes changed photos; rolls back on failure. */
  async function persist(changed: GalleryRecord[], successMessage: string) {
    if (changed.length === 0) return;
    const previous = items;
    const byId = new Map(changed.map((item) => [item.id, item]));
    const ids = [...byId.keys()];

    setItems((current) => current.map((item) => byId.get(item.id) ?? item));
    markSaving(ids, true);
    try {
      await Promise.all(
        changed.map(async (item) => {
          await adminApi.put(`/api/admin/gallery/${item.id}`, galleryPayload(item));
          await adminApi.post(`/api/admin/gallery/${item.id}/publish`);
        })
      );
      setItems((current) =>
        current.map((item) =>
          byId.has(item.id) ? { ...item, isLive: true, hasDraftChanges: false } : item
        )
      );
      toast(successMessage);
    } catch (error) {
      setItems(previous);
      toast(errorMessage(error), "error");
    } finally {
      markSaving(ids, false);
    }
  }

  async function uploadFiles(files: File[]) {
    setUploadError(null);
    const problems = files.map(validateImageFile).filter((problem): problem is string => !!problem);
    const valid = files.filter((file) => !validateImageFile(file));
    if (problems.length > 0) setUploadError(problems.join(" "));
    if (valid.length === 0) return;

    setUploading(valid.length);
    let order = items.reduce((max, item) => Math.max(max, item.displayOrder + 1), 0);
    let added = 0;
    const failures: string[] = [];

    // One at a time so each photo gets its own display order.
    for (const file of valid) {
      let publicId: string | null = null;
      try {
        const image = await uploadImage(file, "gallery", altFromFileName(file));
        publicId = image.publicId;
        const content = {
          title: "",
          caption: "",
          category: uploadCategory,
          image,
          isVisibleOnGallery: true,
          isVisibleOnHomepage: false,
          displayOrder: Math.min(order, 10000),
        };
        const created = await adminApi.post<{ _id: string }>("/api/admin/gallery", content);
        const id = String(created._id);
        await adminApi.post(`/api/admin/gallery/${id}/publish`);
        order += 1;
        added += 1;
        setItems((current) => [
          ...current,
          {
            ...content,
            id,
            isLive: true,
            hasDraftChanges: false,
            publishedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ]);
      } catch (error) {
        failures.push(`${file.name}: ${errorMessage(error)}`);
        // An uploaded image that never became a gallery item is unused.
        if (publicId) await deleteImagesQuietly([publicId]);
      } finally {
        setUploading((count) => count - 1);
      }
    }

    if (failures.length > 0) {
      setUploadError([...problems, ...failures].join(" "));
    }
    if (added > 0) {
      toast(
        `${added} photo${added === 1 ? "" : "s"} added to ${galleryCategoryLabel(uploadCategory)}.`
      );
    }
  }

  function saveItem(item: GalleryRecord, patch: Partial<GalleryRecord>) {
    const message =
      patch.isVisibleOnGallery === false
        ? "Photo hidden from the Gallery page."
        : patch.isVisibleOnGallery === true
          ? "Photo shown on the Gallery page."
          : "Photo saved. The website is updated.";
    void persist([{ ...item, ...patch }], message);
  }

  function assign(spot: number, photoId: string | null) {
    void persist(
      assignSpot(items, spot, photoId),
      photoId ? `Spot ${spot + 1} updated. The homepage is updated.` : "Spot emptied."
    );
  }

  async function confirmRemove() {
    if (!removing) return;
    setRemovePending(true);
    setRemoveError(null);
    try {
      await adminApi.delete(`/api/admin/gallery/${removing.id}`);
      await deleteImagesQuietly([removing.image.publicId]);
      setItems((current) => current.filter((item) => item.id !== removing.id));
      toast("Photo removed.");
      setRemoving(null);
    } catch (error) {
      setRemoveError(errorMessage(error));
    } finally {
      setRemovePending(false);
    }
  }

  // Spot changes touch several photos, so lock the layout while any save runs.
  const layoutBusy = savingIds.size > 0;

  return (
    <>
      <PageHeader title="Gallery" description="Photos on the Gallery page." />

      <Card className="flex flex-wrap items-stretch gap-5 p-5">
        <div className="flex min-w-0 flex-[2_1_320px] flex-col gap-2">
          <DropZone
            title="Upload photos"
            help="Select several photos at once · JPG, PNG or WebP, up to 5 MB each"
            multiple
            iconSize={26}
            titleClassName="text-[15px] font-semibold"
            busy={uploading > 0}
            busyText={`Uploading ${uploading} photo${uploading === 1 ? "" : "s"}…`}
            className="flex-1 p-7"
            onFiles={(files) => void uploadFiles(files)}
          />
          <UploadError message={uploadError} />
        </div>
        <SelectField
          label="Add new photos to"
          className="flex-[1_1_220px] justify-center"
          help="You can change each photo's category afterwards."
          value={uploadCategory}
          options={GALLERY_CATEGORIES}
          onChange={(event) => setUploadCategory(event.target.value)}
        />
      </Card>

      <HomepageLayout
        items={items}
        spots={spots}
        selected={selectedSpot}
        busy={layoutBusy}
        onSelect={setSelectedSpot}
        onAssign={assign}
      />

      {items.length === 0 ? (
        <Card className="px-6 py-10 text-center">
          <strong className="text-[15px]">No photos yet</strong>
          <p className={`${helpClass} mt-1.5 text-[14px]`}>
            Upload photos above. They appear on the Gallery page straight away.
          </p>
        </Card>
      ) : (
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4 p-0">
          {items.map((item, index) => {
            const spot = spots.findIndex((spotItem) => spotItem?.id === item.id);
            return (
              <li key={item.id}>
                <GalleryCard
                  item={item}
                  index={index}
                  spot={spot >= 0 ? spot + 1 : null}
                  saving={savingIds.has(item.id)}
                  onSave={(patch) => saveItem(item, patch)}
                  onRemove={() => {
                    setRemoveError(null);
                    setRemoving(item);
                  }}
                />
              </li>
            );
          })}
        </ul>
      )}

      {removing ? (
        <ConfirmDialog
          title="Remove this photo?"
          description={`“${photoName(removing)}” will be removed from the website${
            removing.isVisibleOnHomepage ? ", including its homepage spot" : ""
          }. This can't be undone.`}
          pending={removePending}
          error={removeError}
          onCancel={() => setRemoving(null)}
          onConfirm={() => void confirmRemove()}
        />
      ) : null}
    </>
  );
}
