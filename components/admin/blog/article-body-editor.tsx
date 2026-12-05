"use client";

import { cn } from "@/lib/utils";
import { useId, useRef } from "react";

import { ACCEPTED_IMAGE_TYPES } from "@/lib/admin/api-client";
import { UploadError, altFromFileName, useImageUploader } from "../ui/images";
import { btn, labelClass } from "../ui/styles";

type Format = "bold" | "italic" | "heading" | "list" | "numbered" | "link" | "quote" | "table";

type Built = { text: string; select?: [number, number] };

/**
 * Article field with the formatting toolbar of the Journal editor reference.
 * The text is stored as Markdown in `content` (a plain string in
 * articleContentSchema) and rendered on the website by
 * components/site/markdown.tsx; toolbar buttons wrap or prefix the selection.
 */
export function ArticleBodyEditor({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const textarea = useRef<HTMLTextAreaElement>(null);
  const id = useId();
  const uploader = useImageUploader("articles");

  /** Replaces the selection and restores a sensible selection afterwards. */
  function replaceSelection(build: (selected: string, start: number, end: number) => Built) {
    const element = textarea.current;
    if (!element) return;
    const { selectionStart: start, selectionEnd: end } = element;
    const { text, select } = build(value.slice(start, end), start, end);
    onChange(value.slice(0, start) + text + value.slice(end));
    requestAnimationFrame(() => {
      element.focus();
      const [from, to] = select ?? [text.length, text.length];
      element.setSelectionRange(start + from, start + to);
    });
  }

  /**
   * Puts blank lines around a block (list, quote, table, image) so the
   * Markdown parser reads it on its own. `select` is relative to the block.
   */
  function asBlock(block: string, start: number, end: number, select?: [number, number]): Built {
    const before = value.slice(0, start);
    const after = value.slice(end);
    const lead = before === "" || before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
    const trail = after === "" || after.startsWith("\n\n") ? "" : after.startsWith("\n") ? "\n" : "\n\n";
    const [from, to] = select ?? [block.length, block.length];
    return { text: lead + block + trail, select: [lead.length + from, lead.length + to] };
  }

  function format(kind: Format) {
    replaceSelection((selected, start, end) => {
      switch (kind) {
        case "bold": {
          const inner = selected || "bold text";
          return { text: `**${inner}**`, select: [2, 2 + inner.length] };
        }
        case "italic": {
          const inner = selected || "italic text";
          return { text: `*${inner}*`, select: [1, 1 + inner.length] };
        }
        case "heading": {
          const inner = selected || "Heading";
          return { text: `\n## ${inner}\n`, select: [4, 4 + inner.length] };
        }
        case "list":
        case "numbered": {
          const items = (selected || "List item")
            .split("\n")
            .map((line, index) => {
              const clean = line.replace(/^\s*(?:[-*+•]|\d+[.)])\s*/, "");
              return kind === "list" ? `- ${clean}` : `${index + 1}. ${clean}`;
            })
            .join("\n");
          return asBlock(items, start, end);
        }
        case "quote": {
          const inner = (selected || "Quote").replace(/\s*\n\s*/g, " ");
          return asBlock(`> ${inner}`, start, end, [2, 2 + inner.length]);
        }
        case "table":
          return asBlock("| Column | Column |\n| --- | --- |\n| Cell | Cell |", start, end, [2, 8]);
        case "link": {
          const inner = selected || "link text";
          const url = "https://";
          const text = `[${inner}](${url})`;
          return { text, select: [inner.length + 3, inner.length + 3 + url.length] };
        }
      }
    });
  }

  async function insertImage(file: File) {
    const [uploaded] = await uploader.upload([file], altFromFileName);
    if (!uploaded) return;
    // ![alt](url "caption"): the cursor lands in the empty caption, ready to type one.
    const image = `![${uploaded.alt.replace(/[[\]]/g, "")}](${uploaded.url} "")`;
    replaceSelection((_selected, start, end) =>
      asBlock(image, start, end, [image.length - 2, image.length - 2])
    );
  }

  const toolButton = cn(btn.icon, "h-7 w-auto px-2 text-[13px] text-[#2A1215]");

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={labelClass}>
        Article<span className="text-[#B42318]" aria-hidden="true"> *</span>
      </label>
      <div
        className={`overflow-hidden rounded-lg border ${
          error ? "border-[#B42318]" : "border-[#E2D3C7]"
        }`}
      >
        <div
          role="toolbar"
          aria-label="Formatting"
          aria-controls={id}
          className="flex flex-wrap items-center gap-0.5 border-b border-[#ECE2D9] bg-[#FBF7F2] px-2 py-1"
        >
          <button type="button" className={cn(toolButton, "w-7 px-0 font-bold")} aria-label="Bold" onClick={() => format("bold")}>
            B
          </button>
          <button
            type="button"
            className={cn(toolButton, "w-7 px-0 font-[Georgia,serif] italic")}
            aria-label="Italic"
            onClick={() => format("italic")}
          >
            I
          </button>
          <span aria-hidden="true" className="mx-1 h-[18px] w-px bg-[#E2D3C7]" />
          <button type="button" className={toolButton} onClick={() => format("heading")}>
            Heading
          </button>
          <button type="button" className={toolButton} aria-label="Bulleted list" onClick={() => format("list")}>
            • List
          </button>
          <button type="button" className={toolButton} aria-label="Numbered list" onClick={() => format("numbered")}>
            1. List
          </button>
          <button type="button" className={toolButton} onClick={() => format("link")}>
            Link
          </button>
          <label
            className={cn(
              toolButton,
              "relative has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#7E0F0D]",
              uploader.uploading && "pointer-events-none opacity-60"
            )}
          >
            {uploader.uploading ? "Uploading…" : "Image"}
            <span className="sr-only"> (insert an image)</span>
            <input
              type="file"
              accept={ACCEPTED_IMAGE_TYPES}
              className="absolute size-px opacity-0"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) void insertImage(file);
              }}
            />
          </label>
          <button type="button" className={toolButton} onClick={() => format("quote")}>
            Quote
          </button>
          <button type="button" className={toolButton} onClick={() => format("table")}>
            Table
          </button>
        </div>
        <textarea
          ref={textarea}
          id={id}
          value={value}
          maxLength={50000}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : `${id}-help`}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Start writing…"
          className="box-border block min-h-[360px] w-full resize-y border-0 p-4 text-[15px] leading-[1.7] text-[#2A1215] placeholder:text-[#A08286] focus-visible:outline-offset-[-2px]"
        />
      </div>
      {error ? (
        <p id={`${id}-error`} className="m-0 text-[12px] text-[#B42318]">
          {error}
        </p>
      ) : (
        <p id={`${id}-help`} className="m-0 text-[12px] leading-[1.45] text-[#7A5A5E]">
          Use Heading for section titles. Images can have a caption: type it between the quotes after the image.
        </p>
      )}
      <UploadError message={uploader.error} />
    </div>
  );
}
