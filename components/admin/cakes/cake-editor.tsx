"use client";

import { useId, useState } from "react";

import { adminApi, errorMessage } from "@/lib/admin/api-client";
import { withCurrent } from "@/lib/admin/categories";
import { slugify } from "@/lib/admin/slug";
import type { CakeCategory, CakeRecord, ImageValue } from "@/lib/admin/types";
import {
  CAKE_AVAILABILITY,
  CAKE_COLLECTION,
  CAKE_PHOTO_LIMIT,
  HOMEPAGE_CAKE_LIMIT,
  homepageLimitMessage,
} from "@/lib/cake-rules";
import { cn } from "@/lib/utils";
import { AdminIcon } from "../admin-icon";
import { ConfirmDialog } from "../ui/dialogs";
import { SelectField, TextAreaField, TextField } from "../ui/field";
import { DropZone, Thumb, UploadError, useImageUploader } from "../ui/images";
import { Chip, EditorCard, EditorSection, ErrorBanner, FieldGrid, PageHeader, PublicationChip } from "../ui/primitives";
import { SaveBar } from "../ui/save-bar";
import { btn, helpClass, labelClass } from "../ui/styles";
import { useAdminToast } from "../ui/toast";
import { useDocumentEditor } from "../ui/use-document-editor";
import { cakeFormToPayload, toCakeForm, validateCakeForm, type CakeForm } from "./cake-form";

export function CakeEditor({
  cake,
  categories,
  homepageTaken,
}: {
  cake: CakeRecord | null;
  categories: CakeCategory[];
  /** Names of the other cakes marked "Show on homepage". */
  homepageTaken: string[];
}) {
  const toast = useAdminToast();
  const editor = useDocumentEditor<CakeForm>({
    id: cake?.id ?? null,
    initial: toCakeForm(cake),
    publication: cake,
    endpoint: "/api/admin/cakes",
    listPath: "/admin/cakes",
    noun: "Cake",
    toPayload: cakeFormToPayload,
    validate: validateCakeForm,
    imagesOf: (form) => form.photos.map((photo) => photo.publicId),
  });
  const { values, update, fieldErrors } = editor;
  // New cakes keep the page address in step with the name until it is edited.
  const [slugFollowsName, setSlugFollowsName] = useState(cake === null);
  const [unpublishing, setUnpublishing] = useState(false);
  const [unpublishError, setUnpublishError] = useState<string | null>(null);

  const homepageFull = homepageTaken.length >= HOMEPAGE_CAKE_LIMIT;
  const busy = editor.pending !== null || unpublishing;

  function setName(name: string) {
    editor.setValues((current) => ({
      ...current,
      name,
      slug: slugFollowsName ? slugify(name) : current.slug,
    }));
  }

  async function unpublish() {
    if (!cake) return;
    setUnpublishing(true);
    setUnpublishError(null);
    try {
      await adminApi.delete(`/api/admin/cakes/${cake.id}/publish`);
      editor.setStatus({ isLive: false, hasDraftChanges: true });
      toast("Cake unpublished. Its page and card are no longer on the website.");
    } catch (error) {
      setUnpublishError(errorMessage(error));
    } finally {
      setUnpublishing(false);
    }
  }

  const categoryOptions = withCurrent(
    [{ value: "", label: "No category" }, ...categories.map((c) => ({ value: c.name, label: c.name }))],
    values.category
  );

  return (
    <>
      <PageHeader
        back={{ href: "/admin/cakes", label: "Back to Cake Shop" }}
        title={cake ? "Edit cake" : "New cake"}
        actions={
          cake ? (
            <>
              <PublicationChip
                className="h-[26px]"
                isLive={editor.status.isLive}
                hasDraftChanges={editor.status.hasDraftChanges}
              />
              {editor.status.isLive ? (
                <a
                  href={`/cakes/${cake.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(btn.secondary, btn.small)}
                >
                  <AdminIcon name="external" size={14} color="#2A1215" />
                  View cake page
                </a>
              ) : null}
            </>
          ) : null
        }
      />

      {editor.error ? <ErrorBanner message={editor.error.message} details={editor.error.details} /> : null}

      <EditorCard>
        <EditorSection
          title="Cake details"
          description="The short description is shown on the cake card; the full description on the cake's own page."
        >
          <TextField
            label="Cake name"
            required
            value={values.name}
            maxLength={120}
            error={fieldErrors.name}
            onChange={(event) => setName(event.target.value)}
          />
          <TextField
            label="Page address"
            required
            help={`The cake page's web address: /cakes/${values.slug || "…"}. Lowercase letters, numbers and hyphens.`}
            value={values.slug}
            maxLength={160}
            error={fieldErrors.slug}
            onChange={(event) => {
              setSlugFollowsName(false);
              update("slug", event.target.value.toLowerCase());
            }}
          />
          <SelectField
            label="Category"
            help={
              categories.length === 0
                ? "No categories yet. Add them with “Categories” on the Cake Shop page."
                : "Customers can filter the Cake Shop by category. Manage the list with “Categories” on the Cake Shop page."
            }
            value={values.category}
            error={fieldErrors.category}
            options={categoryOptions}
            onChange={(event) => update("category", event.target.value)}
          />
          <TextAreaField
            label="Short description"
            required
            textareaClassName="min-h-[76px]"
            help="One or two sentences. Shown on the cake card."
            value={values.shortDescription}
            maxLength={300}
            error={fieldErrors.shortDescription}
            onChange={(event) => update("shortDescription", event.target.value)}
          />
          <TextAreaField
            label="Full description"
            textareaClassName="min-h-[120px]"
            help="Optional. Shown on the cake page below the short description."
            value={values.description}
            maxLength={5000}
            error={fieldErrors.description}
            onChange={(event) => update("description", event.target.value)}
          />
        </EditorSection>

        <EditorSection
          title="Photos"
          description={`Up to ${CAKE_PHOTO_LIMIT} photos. The first photo is the main image on the card and the cake page. A photo is needed to publish.`}
        >
          <CakePhotos
            photos={values.photos}
            name={values.name}
            error={fieldErrors.images}
            onChange={(photos) => update("photos", photos)}
          />
        </EditorSection>

        <EditorSection
          title="Photo notes"
          description="Optional handwritten notes beside the main photo on the cake page. An empty note is hidden with its arrow."
        >
          <FieldGrid>
            <TextField
              label="Left note"
              placeholder="e.g. vanilla sponge"
              value={values.noteLeft}
              maxLength={40}
              error={fieldErrors.noteLeft}
              onChange={(event) => update("noteLeft", event.target.value)}
            />
            <TextField
              label="Right note"
              placeholder="e.g. hand-piped roses"
              value={values.noteRight}
              maxLength={40}
              error={fieldErrors.noteRight}
              onChange={(event) => update("noteRight", event.target.value)}
            />
          </FieldGrid>
        </EditorSection>

        <EditorSection
          title="Price & options"
          description="Fill in only what is confirmed. Empty rows are hidden on the cake page."
        >
          <FieldGrid>
            <TextField
              label="Flavour / variant"
              value={values.flavour}
              maxLength={120}
              error={fieldErrors.flavour}
              onChange={(event) => update("flavour", event.target.value)}
            />
            <TextField
              label="Size / weight"
              value={values.size}
              maxLength={120}
              error={fieldErrors.size}
              onChange={(event) => update("size", event.target.value)}
            />
          </FieldGrid>
          <TextField
            label="Price"
            placeholder="Price on enquiry"
            help="Optional, as customers should see it. Leave empty to show “Price on enquiry”."
            value={values.price}
            maxLength={80}
            error={fieldErrors.price}
            onChange={(event) => update("price", event.target.value)}
          />
          <dl className="m-0 grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-5">
            <ReadOnlyRow label="Availability" value={CAKE_AVAILABILITY} help="Shown on every cake." />
            <ReadOnlyRow label="Collection" value={CAKE_COLLECTION} help="Home delivery is not offered." />
          </dl>
        </EditorSection>

        <EditorSection title="Where it shows" description="The Cake Shop page lists every published cake.">
          <SwitchRow
            label="Featured badge"
            help="Adds a “Featured” badge to the cake card."
            checked={values.isFeatured}
            onChange={(checked) => update("isFeatured", checked)}
          />
          <SwitchRow
            label="Show on homepage"
            help={
              !values.showOnHomepage && homepageFull
                ? homepageLimitMessage(homepageTaken)
                : `Shown in the homepage cake section, up to ${HOMEPAGE_CAKE_LIMIT} cakes.`
            }
            checked={values.showOnHomepage}
            disabled={!values.showOnHomepage && homepageFull}
            error={fieldErrors.showOnHomepage}
            onChange={(checked) => update("showOnHomepage", checked)}
          />
        </EditorSection>

        {cake ? (
          <>
            {editor.status.isLive ? (
              <EditorSection
                title="Unpublish"
                description="Takes the cake card and the cake page off the website. The cake stays here as a draft."
              >
                <button
                  type="button"
                  className={cn(btn.secondary, "self-start")}
                  onClick={() => void unpublish()}
                  disabled={busy}
                >
                  {unpublishing ? "Unpublishing…" : "Unpublish cake"}
                </button>
                {unpublishError ? (
                  <p role="alert" className="m-0 text-[13px] text-[#B42318]">
                    {unpublishError}
                  </p>
                ) : null}
              </EditorSection>
            ) : null}
            <EditorSection
              title="Remove this cake"
              danger
              description="Deletes the cake, its photos and its public cake page."
            >
              <button
                type="button"
                className={cn(btn.danger, "self-start")}
                onClick={editor.remove.ask}
                disabled={busy}
              >
                Remove this cake
              </button>
            </EditorSection>
          </>
        ) : null}
      </EditorCard>

      <SaveBar {...editor.saveBar} />

      {editor.remove.confirming ? (
        <ConfirmDialog
          title={`Remove “${cake?.name ?? "this cake"}”?`}
          description="The cake and its photos will be deleted, and its cake page will no longer exist on the website. This can't be undone."
          pending={editor.remove.pending}
          error={editor.pending === null ? editor.error?.message : null}
          onCancel={editor.remove.cancel}
          onConfirm={editor.remove.confirm}
        />
      ) : null}
    </>
  );
}

function ReadOnlyRow({ label, value, help }: { label: string; value: string; help: string }) {
  return (
    <div className="flex flex-col gap-2">
      <dt className={labelClass}>{label}</dt>
      <dd className="m-0 flex h-10 items-center rounded-lg bg-[#FBF7F2] px-3 text-[14px] text-[#2A1215]">{value}</dd>
      <dd className={helpClass}>{help}</dd>
    </div>
  );
}

/** On/off switch row (same look as the Journal's "Featured article"). */
function SwitchRow({
  label,
  help,
  checked,
  disabled = false,
  error,
  onChange,
}: {
  label: string;
  help: string;
  checked: boolean;
  disabled?: boolean;
  error?: string;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="flex flex-col gap-0.5">
        <span id={`${id}-label`} className={labelClass}>
          {label}
        </span>
        <span id={`${id}-help`} className={cn(helpClass, disabled && "text-[#8A5A05]")}>
          {help}
        </span>
        {error ? (
          <span id={`${id}-error`} className="text-[12px] leading-[1.45] text-[#B42318]">
            {error}
          </span>
        ) : null}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={error ? `${id}-error ${id}-help` : `${id}-help`}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 h-6 w-11 flex-none cursor-pointer rounded-full border-0 p-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E0F0D] disabled:cursor-not-allowed disabled:opacity-50",
          checked ? "bg-[#7E0F0D]" : "bg-[#E2D3C7]"
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-[3px] left-[3px] size-[18px] rounded-full bg-white shadow-sm transition-transform",
            checked && "translate-x-5"
          )}
        />
      </button>
    </div>
  );
}

function CakePhotos({
  photos,
  name,
  error,
  onChange,
}: {
  photos: ImageValue[];
  name: string;
  error?: string;
  onChange: (photos: ImageValue[]) => void;
}) {
  const uploader = useImageUploader("cakes");
  const [limitNote, setLimitNote] = useState<string | null>(null);
  const room = CAKE_PHOTO_LIMIT - photos.length;

  async function onFiles(files: File[]) {
    setLimitNote(
      files.length > room
        ? `Only ${room} more photo${room === 1 ? "" : "s"} can be added (up to ${CAKE_PHOTO_LIMIT}). The first ${room === 1 ? "one was" : `${room} were`} uploaded.`
        : null
    );
    const uploaded = await uploader.upload(files.slice(0, room), () => name.trim() || "Cake photo");
    if (uploaded.length > 0) onChange([...photos, ...uploaded].slice(0, CAKE_PHOTO_LIMIT));
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    const next = [...photos];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  const iconButton = cn(btn.icon, "size-7 bg-white hover:bg-white");

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-3">
        {photos.map((photo, index) => (
          <Thumb key={photo.publicId} image={photo} className="h-[130px] w-full">
            {index === 0 ? (
              <Chip tone="rubi" className="absolute top-2 left-2 bg-white">
                Main photo
              </Chip>
            ) : null}
            <span className="absolute right-2 bottom-2 flex gap-1">
              <button
                type="button"
                className={iconButton}
                onClick={() => move(index, -1)}
                disabled={index === 0}
                aria-label={`Move photo ${index + 1} earlier`}
                title="Move earlier"
              >
                <AdminIcon name="up" size={14} color="#2A1215" className="-rotate-90" />
              </button>
              <button
                type="button"
                className={iconButton}
                onClick={() => move(index, 1)}
                disabled={index === photos.length - 1}
                aria-label={`Move photo ${index + 1} later`}
                title="Move later"
              >
                <AdminIcon name="down" size={14} color="#2A1215" className="-rotate-90" />
              </button>
              <button
                type="button"
                className={iconButton}
                onClick={() => onChange(photos.filter((_, i) => i !== index))}
                aria-label={`Remove photo ${index + 1}`}
                title="Remove photo"
              >
                <AdminIcon name="trash" size={14} color="#B42318" />
              </button>
            </span>
          </Thumb>
        ))}
        {room > 0 ? (
          <DropZone
            title={photos.length === 0 ? "Upload photos" : "Add photos"}
            help={`JPG, PNG or WebP, up to 5 MB each · ${room} of ${CAKE_PHOTO_LIMIT} left`}
            multiple
            busy={uploader.uploading}
            busyText={`Uploading ${uploader.uploadingCount} photo${uploader.uploadingCount === 1 ? "" : "s"}…`}
            className="col-span-2 box-border min-h-[130px]"
            onFiles={(files) => void onFiles(files)}
          />
        ) : null}
      </div>
      {room <= 0 ? <p className={helpClass}>{CAKE_PHOTO_LIMIT} photos added. Remove one to add another.</p> : null}
      {limitNote ? <p className={cn(helpClass, "text-[#8A5A05]")}>{limitNote}</p> : null}
      {error ? (
        <p role="alert" className="m-0 text-[12px] leading-[1.45] text-[#B42318]">
          {error}
        </p>
      ) : null}
      <UploadError message={uploader.error} />
    </div>
  );
}
