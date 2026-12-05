"use client";

import { btn } from "./styles";

type SaveBarProps = {
  dirty: boolean;
  /** A published version exists on the website. */
  isLive: boolean;
  /** The saved draft differs from what is published. */
  hasDraftChanges: boolean;
  pending: "save" | "publish" | null;
  onDiscard: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
  /** New, never-saved items can only be saved as a draft first. */
  canPublish?: boolean;
};

/**
 * Sticky bottom bar from Admin.dc.html (`showSave`). The existing backend
 * saves drafts and publishes separately, so the single "Save changes"
 * button of the reference is split into "Save draft" and "Publish".
 */
export function SaveBar({
  dirty,
  isLive,
  hasDraftChanges,
  pending,
  onDiscard,
  onSaveDraft,
  onPublish,
  canPublish = true,
}: SaveBarProps) {
  const status = dirty
    ? { tone: "amber", text: "Unsaved changes" }
    : hasDraftChanges
      ? {
          tone: "amber",
          text: isLive
            ? "Draft saved · publish to update the website"
            : "Draft saved · not on the website yet",
        }
      : { tone: "green", text: "Published · the website is up to date" };

  const busy = pending !== null;

  return (
    <div className="sticky bottom-0 z-30 -mx-5 mt-auto -mb-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECE2D9] bg-white px-5 py-3 shadow-[0_-6px_20px_rgba(61,13,17,0.05)] sm:-mx-8 sm:-mb-8 sm:px-8">
      <span
        className={`flex items-center gap-2 text-[13px] ${
          status.tone === "amber" ? "text-[#8A5A05]" : "text-[#1F6B3A]"
        }`}
      >
        <span
          aria-hidden="true"
          className={`size-2 rounded-full ${
            status.tone === "amber" ? "bg-[#E0A422]" : "bg-[#3B9A5A]"
          }`}
        />
        {status.text}
      </span>
      <span className="flex flex-wrap gap-2">
        <button
          type="button"
          className={btn.secondary}
          onClick={onDiscard}
          disabled={!dirty || busy}
        >
          Discard
        </button>
        <button
          type="button"
          className={btn.secondary}
          onClick={onSaveDraft}
          disabled={!dirty || busy}
        >
          {pending === "save" ? "Saving…" : "Save draft"}
        </button>
        {canPublish ? (
          <button
            type="button"
            className={btn.primary}
            onClick={onPublish}
            disabled={busy || (!dirty && !hasDraftChanges)}
          >
            {pending === "publish"
              ? "Publishing…"
              : dirty
                ? "Save & publish"
                : "Publish"}
          </button>
        ) : null}
      </span>
    </div>
  );
}
