"use client";

import type { ReactNode } from "react";

import { AdminIcon } from "../admin-icon";
import { btn, helpClass } from "./styles";

/** Opens a native <dialog> as modal (focus trap + Esc) when it mounts. */
function showModalOnMount(dialog: HTMLDialogElement | null) {
  if (dialog && !dialog.open) dialog.showModal();
}

/* ------------------------------------------------------------------ */
/* Confirm removal (Admin.dc.html `confirm`)                           */
/* ------------------------------------------------------------------ */

type ConfirmDialogProps = {
  title?: string;
  description?: ReactNode;
  confirmLabel?: string;
  pending?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Render it only while open; it opens itself on mount. */
export function ConfirmDialog({
  title = "Remove this item?",
  description = "It will be removed from the website. This can't be undone.",
  confirmLabel = "Remove",
  pending = false,
  error,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <dialog
      ref={showModalOnMount}
      role="alertdialog"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-description"
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onCancel();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !pending) onCancel();
      }}
      className="m-auto box-border w-[min(100%_-_40px,400px)] rounded-[14px] border-0 bg-white p-6 text-[14px] text-[#2A1215] backdrop:bg-[rgba(42,18,21,0.35)]"
    >
      <div className="flex flex-col gap-4">
        <span
          aria-hidden="true"
          className="flex size-10 items-center justify-center rounded-full bg-[#FEF3F2]"
        >
          <AdminIcon name="alert" size={20} color="#B42318" />
        </span>
        <div className="flex flex-col gap-1.5">
          <strong id="confirm-title" className="text-[16px]">
            {title}
          </strong>
          <p id="confirm-description" className={`${helpClass} text-[14px]`}>
            {description}
          </p>
        </div>
        {error ? (
          <p role="alert" className="m-0 text-[13px] text-[#B42318]">
            {error}
          </p>
        ) : null}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className={btn.secondary}
            onClick={onCancel}
            disabled={pending}
            autoFocus
          >
            Cancel
          </button>
          <button
            type="button"
            className={btn.dangerSolid}
            onClick={onConfirm}
            disabled={pending}
          >
            {pending ? "Removing…" : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Side drawer (Admin.dc.html `drawer`, 440px from the right)          */
/* ------------------------------------------------------------------ */

type DrawerProps = {
  title: string;
  children: ReactNode;
  footer: ReactNode;
  onClose: () => void;
  /** Blocks closing while a save is running. */
  busy?: boolean;
};

/** Render it only while open; it opens itself on mount. */
export function Drawer({ title, children, footer, onClose, busy }: DrawerProps) {
  return (
    <dialog
      ref={showModalOnMount}
      aria-labelledby="drawer-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
      className="mt-0 mr-0 mb-0 ml-auto box-border h-full max-h-none w-[min(100%,440px)] max-w-none border-0 bg-white p-0 text-[14px] text-[#2A1215] shadow-[-10px_0_40px_rgba(42,18,21,0.15)] backdrop:bg-[rgba(42,18,21,0.35)]"
    >
      <div className="flex h-full flex-col">
        <div className="box-border flex h-16 flex-none items-center justify-between gap-3 border-b border-[#ECE2D9] px-6">
          <h2 id="drawer-title" className="m-0 text-[16px] font-semibold">
            {title}
          </h2>
          <button
            type="button"
            className={btn.icon}
            onClick={onClose}
            disabled={busy}
            aria-label="Close"
          >
            <AdminIcon name="close" size={18} color="#2A1215" />
          </button>
        </div>
        <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-6">
          {children}
        </div>
        <div className="flex flex-none flex-wrap justify-end gap-2 border-t border-[#ECE2D9] px-6 py-4">
          {footer}
        </div>
      </div>
    </dialog>
  );
}
