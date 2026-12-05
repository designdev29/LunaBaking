"use client";

import { cn } from "@/lib/utils";
import { useId, useState } from "react";

import { BLOG_CATEGORIES, withCurrent } from "@/lib/admin/categories";
import { slugify } from "@/lib/admin/slug";
import type { ArticleRecord } from "@/lib/admin/types";
import { readingMinutes } from "@/lib/public/text";
import { AdminIcon } from "../admin-icon";
import { ConfirmDialog } from "../ui/dialogs";
import { Field, SelectField, TextAreaField, TextField } from "../ui/field";
import { DropZone, Thumb, UploadButton, UploadError, useImageUploader } from "../ui/images";
import { Card, ErrorBanner, PageHeader } from "../ui/primitives";
import { SaveBar } from "../ui/save-bar";
import { btn, helpClass, inputClass, labelClass } from "../ui/styles";
import { useDocumentEditor } from "../ui/use-document-editor";
import { ArticleBodyEditor } from "./article-body-editor";
import {
  articleFormToPayload,
  formatDate,
  toArticleForm,
  validateArticleForm,
  type ArticleForm,
} from "./article-form";

const categoryOptions = BLOG_CATEGORIES.map((category) => ({ value: category, label: category }));

/** Journal article editor (Edit article reference): content left, settings right. */
export function ArticleEditor({
  article,
  nextDisplayOrder = 0,
}: {
  article: ArticleRecord | null;
  nextDisplayOrder?: number;
}) {
  const editor = useDocumentEditor<ArticleForm>({
    id: article?.id ?? null,
    initial: toArticleForm(article, nextDisplayOrder),
    publication: article,
    endpoint: "/api/admin/articles",
    listPath: "/admin/blog",
    noun: "Article",
    toPayload: articleFormToPayload,
    validate: validateArticleForm,
    imagesOf: (form) => (form.coverImage ? [form.coverImage.publicId] : []),
  });
  const { values, update, fieldErrors } = editor;
  const [slugFollowsTitle, setSlugFollowsTitle] = useState(article === null);
  const coverUploader = useImageUploader("articles");
  const previewHintId = useId();

  async function uploadCover(files: File[]) {
    const [uploaded] = await coverUploader.upload(files.slice(0, 1), () => values.title.trim());
    if (uploaded) update("coverImage", uploaded);
  }

  // The preview renders the saved draft, looked up by id; the slug only makes the address readable.
  const previewHref = article
    ? `/journal/${encodeURIComponent(article.slug || "article")}?preview=${article.id}`
    : null;

  return (
    <>
      <PageHeader
        back={{ href: "/admin/blog", label: "Back to articles" }}
        title={article ? "Edit article" : "New article"}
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
                Preview article
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : (
              <button
                type="button"
                className={btn.secondary}
                disabled
                title="Save the article first to preview it"
              >
                <AdminIcon name="eye" size={16} color="#2A1215" />
                Preview article
              </button>
            )}
          </>
        }
      />

      {editor.error ? (
        <ErrorBanner message={editor.error.message} details={editor.error.details} />
      ) : null}

      <div className="flex flex-wrap items-start gap-5">
        {/* Article content */}
        <Card className="flex min-w-0 flex-[3_1_480px] flex-col gap-5 p-5">
          <TextField
            label="Title"
            required
            inputClassName="h-[42px] text-[17px] font-semibold"
            value={values.title}
            maxLength={200}
            error={fieldErrors.title}
            onChange={(event) => {
              const title = event.target.value;
              editor.setValues((current) => ({
                ...current,
                title,
                slug: slugFollowsTitle ? slugify(title) : current.slug,
              }));
            }}
          />
          <TextAreaField
            label="Short description"
            required
            textareaClassName="min-h-[64px]"
            placeholder="Shown under the title on the Journal page"
            value={values.excerpt}
            maxLength={400}
            error={fieldErrors.excerpt}
            onChange={(event) => update("excerpt", event.target.value)}
          />
          <ArticleBodyEditor
            value={values.content}
            error={fieldErrors.content}
            onChange={(content) => update("content", content)}
          />
        </Card>

        {/* Article settings */}
        <div className="flex min-w-0 flex-[1_1_280px] flex-col gap-4 lg:max-w-[340px]">
          <Card className="flex flex-col gap-3 p-5">
            <span className={labelClass}>Cover image</span>
            {values.coverImage ? (
              <>
                <Thumb image={values.coverImage} className="aspect-[3/2] w-full rounded-[10px]">
                  <span className="absolute top-2 right-2">
                    <button
                      type="button"
                      className={cn(btn.icon, "size-7 bg-white hover:bg-white")}
                      onClick={() => update("coverImage", null)}
                      aria-label="Remove cover image"
                    >
                      <AdminIcon name="trash" size={14} color="#B42318" />
                    </button>
                  </span>
                </Thumb>
                <div className="flex flex-col [&>label]:w-full">
                  <UploadButton
                    label="Replace"
                    busy={coverUploader.uploading}
                    onFile={(file) => void uploadCover([file])}
                  />
                </div>
              </>
            ) : (
              <DropZone
                title="Upload cover"
                help="1200 × 800 px recommended"
                busy={coverUploader.uploading}
                className="box-border min-h-[140px]"
                onFiles={(files) => void uploadCover(files)}
              />
            )}
            <UploadError message={coverUploader.error} />
            <TextField
              label="Image caption"
              className="mt-1"
              placeholder={values.coverImage ? "Shown under the photo" : "Add a cover image first"}
              disabled={!values.coverImage}
              value={values.coverCaption}
              maxLength={200}
              error={fieldErrors.coverCaption}
              onChange={(event) => update("coverCaption", event.target.value)}
            />
          </Card>

          <Card className="flex flex-col gap-4 p-5">
            <SelectField
              label="Category"
              required
              value={values.category}
              options={withCurrent(categoryOptions, values.category)}
              error={fieldErrors.category}
              onChange={(event) => update("category", event.target.value)}
            />
            <TextField
              label="Author"
              placeholder="Author name"
              value={values.author.name}
              maxLength={120}
              error={fieldErrors["author.name"]}
              onChange={(event) => update("author", { ...values.author, name: event.target.value })}
            />
            <TextField
              label="Date"
              type="date"
              help={
                values.publishDate
                  ? undefined
                  : article?.publishedAt
                    ? `Empty: shows the publish date (${formatDate(article.publishedAt)}).`
                    : "Empty: shows the date it is published."
              }
              value={values.publishDate}
              error={fieldErrors.publishDate}
              onChange={(event) => update("publishDate", event.target.value)}
            />
            <Field label="Read time" error={fieldErrors.readMinutes}>
              {(props) => (
                <span className="relative flex">
                  <input
                    {...props}
                    type="text"
                    inputMode="numeric"
                    placeholder={`${readingMinutes(values.content)} (estimated)`}
                    value={values.readMinutes}
                    maxLength={3}
                    onChange={(event) => update("readMinutes", event.target.value.replace(/\D/g, ""))}
                    className={cn(inputClass, "pr-12")}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[14px] text-[#7A5A5E]"
                  >
                    min
                  </span>
                </span>
              )}
            </Field>
            <TextField
              label="Page address"
              required
              help="The article's web address. Lowercase letters, numbers and hyphens."
              value={values.slug}
              maxLength={160}
              error={fieldErrors.slug}
              onChange={(event) => {
                setSlugFollowsTitle(false);
                update("slug", event.target.value.toLowerCase());
              }}
            />
            <FeaturedSwitch
              checked={values.isFeatured}
              onChange={(checked) => update("isFeatured", checked)}
            />
          </Card>

          {article ? (
            <button type="button" className={cn(btn.secondary, "self-start")} onClick={editor.remove.ask}>
              Remove article
            </button>
          ) : null}
        </div>
      </div>

      <SaveBar {...editor.saveBar} />

      {editor.remove.confirming ? (
        <ConfirmDialog
          title="Remove this article?"
          description="The article will be removed from the Baking Journal. This can't be undone."
          pending={editor.remove.pending}
          error={editor.pending === null ? editor.error?.message : null}
          onCancel={editor.remove.cancel}
          onConfirm={editor.remove.confirm}
        />
      ) : null}
    </>
  );
}

/** "Featured article" on/off switch. */
function FeaturedSwitch({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 pt-1">
      <span className="flex flex-col gap-0.5">
        <span id={`${id}-label`} className={labelClass}>
          Featured article
        </span>
        <span id={`${id}-help`} className={helpClass}>
          Shown large at the top of the Journal.
        </span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-help`}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 flex-none cursor-pointer rounded-full border-0 p-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E0F0D]",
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
