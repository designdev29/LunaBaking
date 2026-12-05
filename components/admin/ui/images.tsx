"use client";

import { cn } from "@/lib/utils";
import { useCallback, useState, type CSSProperties, type ReactNode } from "react";

import {
  ACCEPTED_IMAGE_TYPES,
  errorMessage,
  uploadImage,
  type ImageFolder,
} from "@/lib/admin/api-client";
import type { ImageValue } from "@/lib/admin/types";
import { AdminIcon, type AdminIconName } from "../admin-icon";
import { btn, dropClass, helpClass, thumbClass } from "./styles";

/**
 * Cloudinary images are shown with a plain <img>: next.config.ts has no
 * remotePatterns for Cloudinary, and the admin only needs small previews.
 */
export function AdminImage({
  src,
  alt,
  className = "",
  style,
}: {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={cn("block size-full object-cover", className)}
      style={style}
    />
  );
}

/** .th — image, or the biscuit placeholder with a small label. */
export function Thumb({
  image,
  label = "",
  className = "",
  style,
  children,
}: {
  image: ImageValue | null;
  label?: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <div className={cn(thumbClass, "relative", className)} style={style}>
      {image ? (
        <AdminImage src={image.url} alt={image.alt} className="absolute inset-0" />
      ) : (
        <span className="px-2 text-center">{label}</span>
      )}
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Drop zone (.drop)                                                    */
/* ------------------------------------------------------------------ */

type DropZoneProps = {
  title: string;
  help?: string;
  icon?: AdminIconName;
  iconSize?: number;
  multiple?: boolean;
  busy?: boolean;
  busyText?: string;
  className?: string;
  titleClassName?: string;
  onFiles: (files: File[]) => void;
};

/** Click or drag-and-drop file picker styled as the reference `.drop`. */
export function DropZone({
  title,
  help,
  icon = "upload",
  iconSize = 22,
  multiple = false,
  busy = false,
  busyText = "Uploading…",
  className = "",
  titleClassName = "font-semibold",
  onFiles,
}: DropZoneProps) {
  const [dragging, setDragging] = useState(false);

  return (
    <label
      className={cn(dropClass, dragging && "bg-[#FFF1F2]", busy && "pointer-events-none opacity-70", className)}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        const files = Array.from(event.dataTransfer.files);
        if (files.length > 0) onFiles(multiple ? files : files.slice(0, 1));
      }}
      aria-busy={busy}
    >
      <AdminIcon name={busy ? "upload" : icon} size={iconSize} color="#7E0F0D" />
      <span className={titleClassName}>{busy ? busyText : title}</span>
      {help ? <span className={helpClass}>{help}</span> : null}
      <input
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        multiple={multiple}
        disabled={busy}
        className="absolute size-px opacity-0"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          if (files.length > 0) onFiles(files);
        }}
      />
    </label>
  );
}

/** Small secondary button that opens a file picker (e.g. "Upload photo"). */
export function UploadButton({
  label,
  busy,
  onFile,
}: {
  label: string;
  busy?: boolean;
  onFile: (file: File) => void;
}) {
  return (
    <label
      className={cn(
        btn.secondary,
        btn.small,
        "relative has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#7E0F0D]",
        busy && "pointer-events-none opacity-60"
      )}
    >
      {busy ? "Uploading…" : label}
      <input
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        disabled={busy}
        className="absolute size-px opacity-0"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onFile(file);
        }}
      />
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Upload state                                                        */
/* ------------------------------------------------------------------ */

/**
 * Uploads through POST /api/admin/upload into one Cloudinary folder and
 * tracks progress and the last error for the UI.
 */
export function useImageUploader(folder: ImageFolder) {
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(
    async (files: File[], alt: (file: File) => string = () => "") => {
      setError(null);
      setUploading((count) => count + files.length);
      const results = await Promise.allSettled(
        files.map((file) => uploadImage(file, folder, alt(file)))
      );
      setUploading((count) => count - files.length);

      const failures = results.flatMap((result) =>
        result.status === "rejected" ? [errorMessage(result.reason)] : []
      );
      if (failures.length > 0) {
        setError(
          failures.length === 1
            ? failures[0]
            : `${failures.length} photos couldn't be uploaded. ${failures[0]}`
        );
      }

      return results.flatMap((result) =>
        result.status === "fulfilled" ? [result.value] : []
      );
    },
    [folder]
  );

  return {
    upload,
    uploading: uploading > 0,
    uploadingCount: uploading,
    error,
    clearError: () => setError(null),
  };
}

/** "chocolate-cake_01.jpg" → "Chocolate cake 01" (default alt text). */
export function altFromFileName(file: File): string {
  const base = file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").trim();
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : "Photo";
}

export function UploadError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="m-0 text-[12px] leading-[1.45] text-[#B42318]">
      {message}
    </p>
  );
}
