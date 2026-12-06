"use client";

import { cn } from "@/lib/utils";
import { useId, useState } from "react";

import { adminApi, errorMessage } from "@/lib/admin/api-client";
import { slugify } from "@/lib/admin/slug";
import { formatDate } from "@/lib/public/text";
import type { CourseRecord, ImageValue } from "@/lib/admin/types";
import { AdminIcon } from "../admin-icon";
import { ConfirmDialog } from "../ui/dialogs";
import { SelectField, TextAreaField, TextField } from "../ui/field";
import { DropZone, Thumb, UploadError, useImageUploader } from "../ui/images";
import {
  Chip,
  EditorCard,
  EditorSection,
  ErrorBanner,
  FieldGrid,
  PageHeader,
  PublicationChip,
} from "../ui/primitives";
import { SaveBar } from "../ui/save-bar";
import { btn, helpClass, inputClass } from "../ui/styles";
import { useAdminToast } from "../ui/toast";
import { useDocumentEditor } from "../ui/use-document-editor";
import {
  courseFormToPayload,
  toCourseForm,
  validateCourseForm,
  validateCoursePublish,
  type CourseForm,
} from "./course-form";

export function CourseEditor({
  course,
  nextDisplayOrder = 0,
}: {
  course: CourseRecord | null;
  nextDisplayOrder?: number;
}) {
  const editor = useDocumentEditor<CourseForm>({
    id: course?.id ?? null,
    initial: toCourseForm(course, nextDisplayOrder),
    publication: course,
    endpoint: "/api/admin/courses",
    listPath: "/admin/courses",
    noun: "Course",
    toPayload: courseFormToPayload,
    validate: validateCourseForm,
    validatePublish: validateCoursePublish,
    imagesOf: (form) => form.photos.map((photo) => photo.publicId),
  });
  const { values, update, fieldErrors } = editor;
  // New courses keep the page address in step with the title until edited.
  const [slugFollowsTitle, setSlugFollowsTitle] = useState(course === null);
  const toast = useAdminToast();
  const [unpublishing, setUnpublishing] = useState(false);
  const [unpublishError, setUnpublishError] = useState<string | null>(null);
  const busy = editor.pending !== null || unpublishing;
  const previewHintId = useId();

  // The preview renders the saved draft, looked up by id; the slug only makes the address readable.
  const previewHref = course
    ? `/classes/${encodeURIComponent(course.slug || "course")}?preview=${course.id}`
    : null;

  const added = formatDate(course?.createdAt ?? null);
  const saved = formatDate(course?.updatedAt ?? null);
  const dates = [added && `Added ${added}`, saved && `Last saved ${saved}`].filter(Boolean).join(" · ");

  async function unpublish() {
    if (!course) return;
    setUnpublishing(true);
    setUnpublishError(null);
    try {
      await adminApi.delete(`/api/admin/courses/${course.id}/publish`);
      editor.setStatus({ isLive: false, hasDraftChanges: true });
      toast("Course unpublished. Its card and page are no longer on the website.");
    } catch (error) {
      setUnpublishError(errorMessage(error));
    } finally {
      setUnpublishing(false);
    }
  }

  function setTitle(title: string) {
    editor.setValues((current) => ({
      ...current,
      title,
      slug: slugFollowsTitle ? slugify(title) : current.slug,
    }));
  }

  function setPoint(index: number, text: string) {
    update(
      "learningOutcomes",
      values.learningOutcomes.map((point, i) => (i === index ? text : point))
    );
  }

  return (
    <>
      <PageHeader
        back={{ href: "/admin/courses", label: "Back to courses" }}
        title={course ? "Edit course" : "New course"}
        description={dates || undefined}
        actions={
          <>
            {editor.dirty && previewHref ? (
              <span id={previewHintId} className={helpClass}>
                Preview shows the last saved version.
              </span>
            ) : null}
            {previewHref ? (
              <a
                href={previewHref}
                target="_blank"
                rel="noopener"
                className={btn.secondary}
                aria-describedby={editor.dirty ? previewHintId : undefined}
              >
                <AdminIcon name="eye" size={16} color="#2A1215" />
                Preview course
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : (
              <button
                type="button"
                className={btn.secondary}
                disabled
                title="Save the course first to preview it"
              >
                <AdminIcon name="eye" size={16} color="#2A1215" />
                Preview course
              </button>
            )}
            <Chip tone="rubi" className="h-[26px]">
              In-person class
            </Chip>
            {course ? (
              <PublicationChip
                className="h-[26px]"
                isLive={editor.status.isLive}
                hasDraftChanges={editor.status.hasDraftChanges}
              />
            ) : null}
          </>
        }
      />

      {editor.error ? (
        <ErrorBanner message={editor.error.message} details={editor.error.details} />
      ) : null}

      <EditorCard>
        <EditorSection
          title="Basic details"
          description="Shown on the course card and at the top of the course page."
        >
          <TextField
            label="Course title"
            required
            value={values.title}
            maxLength={160}
            error={fieldErrors.title}
            onChange={(event) => setTitle(event.target.value)}
          />
          <TextField
            label="Page address"
            required
            help="Used in the course page's web address. Lowercase letters, numbers and hyphens."
            value={values.slug}
            maxLength={160}
            error={fieldErrors.slug}
            onChange={(event) => {
              setSlugFollowsTitle(false);
              update("slug", event.target.value.toLowerCase());
            }}
          />
          <TextAreaField
            label="Short description"
            required
            textareaClassName="min-h-[76px]"
            help="One or two sentences. Shown on the course card."
            value={values.shortDescription}
            maxLength={300}
            error={fieldErrors.shortDescription}
            onChange={(event) => update("shortDescription", event.target.value)}
          />
          <TextAreaField
            label="Full description"
            required
            textareaClassName="min-h-[140px]"
            help="Shown on the course page."
            value={values.description}
            maxLength={10000}
            error={fieldErrors.description}
            onChange={(event) => update("description", event.target.value)}
          />
          <TextAreaField
            label="Who can join"
            textareaClassName="min-h-[76px]"
            help="One point per line."
            value={values.whoCanJoin}
            error={fieldErrors.whoCanJoin}
            onChange={(event) => update("whoCanJoin", event.target.value)}
          />
        </EditorSection>

        <EditorSection
          title="What students will learn"
          description="Each point appears as one line in the syllabus list."
          fieldsClassName="gap-2.5"
        >
          {values.learningOutcomes.map((point, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className="w-6 flex-none text-right text-[13px] text-[#7A5A5E]">
                {index + 1}
              </span>
              <input
                className={inputClass}
                value={point}
                maxLength={300}
                aria-label={`Learning point ${index + 1}`}
                onChange={(event) => setPoint(index, event.target.value)}
              />
              <button
                type="button"
                className={btn.icon}
                onClick={() =>
                  update(
                    "learningOutcomes",
                    values.learningOutcomes.filter((_, i) => i !== index)
                  )
                }
                aria-label={`Remove point ${index + 1}`}
              >
                <AdminIcon name="close" size={16} color="#7A5A5E" />
              </button>
            </div>
          ))}
          <button
            type="button"
            className={cn(btn.secondary, "mt-1 ml-8 self-start")}
            onClick={() => update("learningOutcomes", [...values.learningOutcomes, ""])}
          >
            <AdminIcon name="plus" size={16} color="#2A1215" />
            Add point
          </button>
        </EditorSection>

        <EditorSection
          title="Course information"
          description="Fill in only what is confirmed. Empty fields are hidden on the website."
        >
          <FieldGrid>
            <TextField
              label="Duration"
              placeholder="e.g. 2 days"
              value={values.duration}
              maxLength={100}
              error={fieldErrors.duration}
              onChange={(event) => update("duration", event.target.value)}
            />
            <TextField
              label="Fees (₹)"
              inputMode="numeric"
              placeholder="e.g. 3500"
              value={values.fee}
              error={fieldErrors["fee.amount"] ?? fieldErrors.fee}
              onChange={(event) => update("fee", event.target.value)}
            />
          </FieldGrid>
          <FieldGrid>
            <TextField
              label="Next batch"
              placeholder="e.g. Starts 15 January"
              value={values.nextBatch}
              maxLength={100}
              error={fieldErrors.nextBatch}
              onChange={(event) => update("nextBatch", event.target.value)}
            />
            <SelectField
              label="Certificate"
              value={values.certificateOnCompletion ? "on-completion" : "not-shown"}
              error={fieldErrors.certificateOnCompletion}
              options={[
                { value: "not-shown", label: "Not shown" },
                { value: "on-completion", label: "Certificate on completion" },
              ]}
              onChange={(event) =>
                update("certificateOnCompletion", event.target.value === "on-completion")
              }
            />
          </FieldGrid>
        </EditorSection>

        <EditorSection
          title="Photos"
          description="The first photo is the main course image. Show real cakes made in this class. A course needs a main photo before it can be published."
        >
          <CoursePhotos
            photos={values.photos}
            title={values.title}
            onChange={(photos) => update("photos", photos)}
          />
          {fieldErrors.photos ? (
            <p role="alert" className="m-0 text-[13px] text-[#B42318]">
              {fieldErrors.photos}
            </p>
          ) : null}
        </EditorSection>

        {course ? (
          <>
            {editor.status.isLive ? (
              <EditorSection
                title="Unpublish"
                description="Takes the course card and the course page off the website. The course stays here as a draft."
              >
                <button
                  type="button"
                  className={cn(btn.secondary, "self-start")}
                  onClick={() => void unpublish()}
                  disabled={busy}
                >
                  {unpublishing ? "Unpublishing…" : "Unpublish course"}
                </button>
                {unpublishError ? (
                  <p role="alert" className="m-0 text-[13px] text-[#B42318]">
                    {unpublishError}
                  </p>
                ) : null}
              </EditorSection>
            ) : null}
            <EditorSection
              title="Remove course"
              danger
              description="Removes the course and its page from the website."
            >
              <button
                type="button"
                className={cn(btn.danger, "self-start")}
                onClick={editor.remove.ask}
                disabled={busy}
              >
                Remove this course
              </button>
            </EditorSection>
          </>
        ) : null}
      </EditorCard>

      <SaveBar {...editor.saveBar} />

      {editor.remove.confirming ? (
        <ConfirmDialog
          title="Remove this course?"
          description="The course and its page will be removed from the website. This can't be undone."
          pending={editor.remove.pending}
          error={editor.pending === null ? editor.error?.message : null}
          onCancel={editor.remove.cancel}
          onConfirm={editor.remove.confirm}
        />
      ) : null}
    </>
  );
}

function CoursePhotos({
  photos,
  title,
  onChange,
}: {
  photos: ImageValue[];
  title: string;
  onChange: (photos: ImageValue[]) => void;
}) {
  const uploader = useImageUploader("courses");

  async function onFiles(files: File[]) {
    const uploaded = await uploader.upload(files, () => title.trim() || "Course photo");
    if (uploaded.length > 0) onChange([...photos, ...uploaded]);
  }

  function makeMain(index: number) {
    onChange([photos[index], ...photos.filter((_, i) => i !== index)]);
  }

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
            <span className="absolute top-2 right-2 flex gap-1">
              {index > 0 ? (
                <button
                  type="button"
                  className={cn(btn.icon, "size-7 bg-white hover:bg-white")}
                  onClick={() => makeMain(index)}
                  aria-label={`Make photo ${index + 1} the main photo`}
                  title="Make main photo"
                >
                  <AdminIcon name="up" size={14} color="#2A1215" />
                </button>
              ) : null}
              <button
                type="button"
                className={cn(btn.icon, "size-7 bg-white hover:bg-white")}
                onClick={() => onChange(photos.filter((_, i) => i !== index))}
                aria-label={`Remove photo ${index + 1}`}
              >
                <AdminIcon name="trash" size={14} color="#B42318" />
              </button>
            </span>
          </Thumb>
        ))}
        <DropZone
          title="Upload photos"
          help="JPG, PNG or WebP, up to 5 MB each"
          multiple
          busy={uploader.uploading}
          busyText={`Uploading ${uploader.uploadingCount} photo${uploader.uploadingCount === 1 ? "" : "s"}…`}
          className="col-span-2 box-border min-h-[130px]"
          onFiles={(files) => void onFiles(files)}
        />
      </div>
      <UploadError message={uploader.error} />
    </div>
  );
}
