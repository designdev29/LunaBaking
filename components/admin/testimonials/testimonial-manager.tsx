"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";

import { adminApi, deleteImagesQuietly, errorMessage } from "@/lib/admin/api-client";
import type { TestimonialRecord } from "@/lib/admin/types";
import { AdminIcon } from "../admin-icon";
import { ConfirmDialog, Drawer } from "../ui/dialogs";
import { toActionError, type ActionError } from "../ui/editor-state";
import { SelectField, TextAreaField, TextField } from "../ui/field";
import { DropZone, Thumb, UploadError, useImageUploader } from "../ui/images";
import { Card, EmptyState, ErrorBanner, NoteBox, PageHeader, PublicationChip } from "../ui/primitives";
import { btn, helpClass, tableHeadClass, tableRowClass } from "../ui/styles";
import { useAdminToast } from "../ui/toast";
import {
  CAN_CREATE_TESTIMONIALS,
  createTestimonial,
  testimonialFormToPayload,
  toTestimonialForm,
  validateTestimonialForm,
  type TestimonialForm,
} from "./testimonial-form";

type Editing = { record: TestimonialRecord | null };

export function TestimonialManager({
  initialTestimonials,
  courseTitles,
}: {
  initialTestimonials: TestimonialRecord[];
  courseTitles: string[];
}) {
  const toast = useAdminToast();
  const [testimonials, setTestimonials] = useState(initialTestimonials);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [removing, setRemoving] = useState<TestimonialRecord | null>(null);
  const [removePending, setRemovePending] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const [publishingId, setPublishingId] = useState<string | null>(null);

  const nextDisplayOrder = Math.min(
    10000,
    testimonials.reduce((max, item) => Math.max(max, item.displayOrder + 1), 0)
  );

  function upsert(record: TestimonialRecord) {
    setTestimonials((current) =>
      current.some((item) => item.id === record.id)
        ? current.map((item) => (item.id === record.id ? record : item))
        : [...current, record]
    );
  }

  async function publish(record: TestimonialRecord) {
    setPublishingId(record.id);
    try {
      await adminApi.post(`/api/admin/testimonials/${record.id}/publish`);
      upsert({ ...record, isLive: true, hasDraftChanges: false });
      toast("Testimonial published. The website is updated.");
    } catch (error) {
      toast(errorMessage(error), "error");
    } finally {
      setPublishingId(null);
    }
  }

  async function confirmRemove() {
    if (!removing) return;
    setRemovePending(true);
    setRemoveError(null);
    try {
      await adminApi.delete(`/api/admin/testimonials/${removing.id}`);
      await deleteImagesQuietly(removing.studentImage ? [removing.studentImage.publicId] : []);
      setTestimonials((current) => current.filter((item) => item.id !== removing.id));
      toast("Testimonial removed.");
      setRemoving(null);
    } catch (error) {
      setRemoveError(errorMessage(error));
    } finally {
      setRemovePending(false);
    }
  }

  const openNew = () => setEditing({ record: null });

  return (
    <>
      <PageHeader
        title="Testimonials"
        description="Real feedback from students who agreed to have it published."
        actions={
          <button type="button" className={btn.primary} onClick={openNew}>
            <AdminIcon name="plus" size={16} color="#FFFFFF" />
            Add testimonial
          </button>
        }
      />

      {testimonials.length === 0 ? (
        <EmptyState
          icon="testimonials"
          title="No testimonials yet"
          description="When a student shares feedback, add it here with their permission. The testimonials section on the website stays hidden until the first one is added."
          action={
            <button type="button" className={btn.primary} onClick={openNew}>
              Add the first testimonial
            </button>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className={tableHeadClass} aria-hidden="true">
            <span className="flex-1">Student</span>
            <span className="hidden w-[120px] md:block">Status</span>
            <span className="w-[120px] text-right">Actions</span>
          </div>
          <ul className="m-0 list-none p-0">
            {testimonials.map((item) => {
              const upToDate = item.isLive && !item.hasDraftChanges;
              return (
                <li key={item.id} className={cn(tableRowClass, "items-start")}>
                  <span className="flex min-w-0 flex-1 items-start gap-3.5">
                    <Thumb image={item.studentImage} className="size-11 rounded-full" />
                    <span className="flex min-w-0 flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => setEditing({ record: item })}
                        className="cursor-pointer self-start border-0 bg-transparent p-0 text-left font-semibold text-[#2A1215] hover:text-[#7E0F0D] hover:underline"
                      >
                        {item.studentName}
                      </button>
                      <span className={helpClass}>
                        {item.courseName || "Course not specified"} · {"★".repeat(item.rating)}
                        <span className="sr-only"> ({item.rating} out of 5)</span>
                      </span>
                      <span className="line-clamp-2 text-[13px] leading-normal text-[#5E3237]">
                        “{item.review}”
                      </span>
                      <span className="md:hidden">
                        <PublicationChip isLive={item.isLive} hasDraftChanges={item.hasDraftChanges} />
                      </span>
                    </span>
                  </span>
                  <span className="hidden w-[120px] flex-none pt-0.5 md:block">
                    <PublicationChip isLive={item.isLive} hasDraftChanges={item.hasDraftChanges} />
                  </span>
                  <span className="flex w-[120px] flex-none items-center justify-end gap-0.5">
                    {!upToDate ? (
                      <button
                        type="button"
                        className={cn(btn.secondary, btn.small, "mr-1")}
                        onClick={() => void publish(item)}
                        disabled={publishingId === item.id}
                      >
                        {publishingId === item.id ? "Publishing…" : "Publish"}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className={btn.icon}
                      onClick={() => setEditing({ record: item })}
                      aria-label={`Edit testimonial from ${item.studentName}`}
                    >
                      <AdminIcon name="edit" size={16} color="#7A5A5E" />
                    </button>
                    <button
                      type="button"
                      className={btn.icon}
                      onClick={() => {
                        setRemoveError(null);
                        setRemoving(item);
                      }}
                      aria-label={`Remove testimonial from ${item.studentName}`}
                    >
                      <AdminIcon name="trash" size={16} color="#B42318" />
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      {editing ? (
        <TestimonialDrawer
          record={editing.record}
          courseTitles={courseTitles}
          nextDisplayOrder={nextDisplayOrder}
          onClose={() => setEditing(null)}
          onUnpublished={(record) => {
            upsert(record);
            setEditing(null);
            toast("Testimonial unpublished. It's no longer on the website.");
          }}
          onSaved={(record, published) => {
            upsert(record);
            setEditing(null);
            toast(
              published
                ? "Testimonial published. The website is updated."
                : "Testimonial saved as a draft. Publish it to show it on the website."
            );
          }}
        />
      ) : null}

      {removing ? (
        <ConfirmDialog
          title="Remove this testimonial?"
          description={`The feedback from ${removing.studentName} will be removed from the website. This can't be undone.`}
          pending={removePending}
          error={removeError}
          onCancel={() => setRemoving(null)}
          onConfirm={() => void confirmRemove()}
        />
      ) : null}
    </>
  );
}

function TestimonialDrawer({
  record,
  courseTitles,
  nextDisplayOrder,
  onClose,
  onSaved,
  onUnpublished,
}: {
  record: TestimonialRecord | null;
  courseTitles: string[];
  nextDisplayOrder: number;
  onClose: () => void;
  onSaved: (record: TestimonialRecord, published: boolean) => void;
  onUnpublished: (record: TestimonialRecord) => void;
}) {
  const isNew = record === null;
  const [form, setForm] = useState<TestimonialForm>(() =>
    toTestimonialForm(record, nextDisplayOrder)
  );
  const [consent, setConsent] = useState(!isNew);
  const [pending, setPending] = useState<"save" | "publish" | "unpublish" | null>(null);
  const [error, setError] = useState<ActionError | null>(null);
  const uploader = useImageUploader("testimonials");

  const canSave = !isNew || CAN_CREATE_TESTIMONIALS;

  function set<K extends keyof TestimonialForm>(key: K, value: TestimonialForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function unpublish() {
    if (!record) return;
    setPending("unpublish");
    setError(null);
    try {
      await adminApi.delete(`/api/admin/testimonials/${record.id}/publish`);
      onUnpublished({ ...record, isLive: false, hasDraftChanges: true, publishedAt: null });
    } catch (caught) {
      setError(toActionError(caught));
    } finally {
      setPending(null);
    }
  }

  async function submit(publish: boolean) {
    const problems = validateTestimonialForm(form);
    if (!consent) problems.consent = "Confirm the student agreed to publish this feedback.";
    if (Object.keys(problems).length > 0) {
      setError({
        message: "Some fields need attention before this can be saved.",
        details: Object.values(problems),
        fields: problems,
      });
      return;
    }

    setPending(publish ? "publish" : "save");
    setError(null);
    try {
      const payload = testimonialFormToPayload(form);
      let id = record?.id ?? null;
      if (id) {
        await adminApi.put(`/api/admin/testimonials/${id}`, payload);
      } else {
        id = await createTestimonial(payload);
      }
      if (publish) await adminApi.post(`/api/admin/testimonials/${id}/publish`);
      onSaved(
        {
          ...payload,
          id,
          isLive: publish || (record?.isLive ?? false),
          hasDraftChanges: !publish,
          publishedAt: publish ? new Date().toISOString() : (record?.publishedAt ?? null),
          updatedAt: new Date().toISOString(),
        },
        publish
      );
    } catch (caught) {
      setError(toActionError(caught));
    } finally {
      setPending(null);
    }
  }

  async function uploadPhoto(files: File[]) {
    const [uploaded] = await uploader.upload(files.slice(0, 1), () =>
      form.studentName.trim() ? `Photo shared by ${form.studentName.trim()}` : "Student photo"
    );
    if (uploaded) set("studentImage", uploaded);
  }

  const courseOptions = [
    { value: "", label: "Not specified" },
    ...courseTitles.map((title) => ({ value: title, label: title })),
    ...(form.courseName && !courseTitles.includes(form.courseName)
      ? [{ value: form.courseName, label: form.courseName }]
      : []),
  ];

  return (
    <Drawer
      title={isNew ? "Add testimonial" : "Edit testimonial"}
      onClose={onClose}
      busy={pending !== null}
      footer={
        <>
          <button type="button" className={btn.secondary} onClick={onClose} disabled={pending !== null}>
            Cancel
          </button>
          <button
            type="button"
            className={btn.secondary}
            onClick={() => void submit(false)}
            disabled={!canSave || pending !== null}
          >
            {pending === "save" ? "Saving…" : "Save draft"}
          </button>
          <button
            type="button"
            className={btn.primary}
            onClick={() => void submit(true)}
            disabled={!canSave || pending !== null}
          >
            {pending === "publish" ? "Publishing…" : "Save & publish"}
          </button>
        </>
      }
    >
      {!canSave ? (
        <NoteBox>
          Saving new testimonials isn&apos;t available yet — the website&apos;s server
          still needs an update for it. You can already edit, publish and remove
          existing testimonials here.
        </NoteBox>
      ) : null}

      {error ? <ErrorBanner message={error.message} details={error.details} /> : null}

      <TextField
        label="Student name"
        required
        value={form.studentName}
        maxLength={120}
        error={error?.fields.studentName}
        onChange={(event) => set("studentName", event.target.value)}
      />
      <SelectField
        label="Course attended"
        value={form.courseName}
        options={courseOptions}
        onChange={(event) => set("courseName", event.target.value)}
      />
      <TextAreaField
        label="Testimonial"
        required
        textareaClassName="min-h-[130px]"
        value={form.review}
        maxLength={2000}
        error={error?.fields.review}
        onChange={(event) => set("review", event.target.value)}
      />
      <SelectField
        label="Rating"
        value={String(form.rating)}
        options={[5, 4, 3, 2, 1].map((stars) => ({
          value: String(stars),
          label: `${"★".repeat(stars)} (${stars} out of 5)`,
        }))}
        onChange={(event) => set("rating", Number(event.target.value))}
      />

      <div className="flex flex-col gap-2">
        <span className="text-[13px] font-semibold text-[#3D0D11]">Photo (optional)</span>
        {form.studentImage ? (
          <div className="flex items-center gap-3">
            <Thumb image={form.studentImage} className="size-16 rounded-full" />
            <button
              type="button"
              className={cn(btn.danger, btn.small)}
              onClick={() => set("studentImage", null)}
            >
              Remove photo
            </button>
          </div>
        ) : null}
        <DropZone
          title={form.studentImage ? "Replace photo" : "Upload student or cake photo"}
          busy={uploader.uploading}
          className="p-4"
          onFiles={(files) => void uploadPhoto(files)}
        />
        <UploadError message={uploader.error} />
      </div>

      <label className="flex items-start gap-2.5 text-[13px] leading-normal">
        <input
          type="checkbox"
          checked={form.isFeatured}
          onChange={(event) => set("isFeatured", event.target.checked)}
          className="m-0 mt-0.5 size-[18px] flex-none accent-[#7E0F0D]"
        />
        <span className="flex flex-col gap-0.5">
          <span className="font-semibold text-[#3D0D11]">Featured</span>
          <span className={helpClass}>
            Shown in the large card at the top of the Student Experiences page. If more than one is featured, the
            first in this list is used.
          </span>
        </span>
      </label>

      {isNew ? (
        <label className="flex items-start gap-2.5 rounded-[10px] bg-[#FBF7F2] p-3.5 text-[13px] leading-normal">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            className="m-0 size-[18px] flex-none accent-[#7E0F0D]"
            aria-invalid={error?.fields.consent ? true : undefined}
          />
          <span>
            This is genuine feedback and the student agreed to have it, and any photo,
            published.
          </span>
        </label>
      ) : null}

      {record?.isLive ? (
        <div className="flex flex-col items-start gap-2 border-t border-[#F1E8E0] pt-4">
          <span className={helpClass}>
            Unpublishing takes this testimonial off the website. It stays here as a draft, and you can publish it
            again at any time.
          </span>
          <button
            type="button"
            className={cn(btn.secondary, btn.small)}
            onClick={() => void unpublish()}
            disabled={pending !== null}
          >
            {pending === "unpublish" ? "Unpublishing…" : "Unpublish"}
          </button>
        </div>
      ) : null}
    </Drawer>
  );
}
