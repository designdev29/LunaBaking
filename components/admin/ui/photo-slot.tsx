"use client";

import { cn } from "@/lib/utils";
import type { ImageFolder } from "@/lib/admin/api-client";
import type { ImageValue } from "@/lib/admin/types";
import { AdminIcon } from "../admin-icon";
import {
  ACCEPTED_IMAGE_TYPES,
} from "@/lib/admin/api-client";
import {
  DropZone,
  Thumb,
  UploadError,
  altFromFileName,
  useImageUploader,
} from "./images";
import { btn } from "./styles";

/**
 * One fixed photo position (e.g. About "Page photos"): shows the photo
 * with Replace / Remove, or an "Add photo" drop tile when empty.
 */
export function PhotoSlot({
  label,
  image,
  folder,
  onChange,
  heightClass = "h-[110px]",
}: {
  label: string;
  image: ImageValue | null;
  folder: ImageFolder;
  onChange: (image: ImageValue | null) => void;
  heightClass?: string;
}) {
  const uploader = useImageUploader(folder);

  async function onFiles(files: File[]) {
    const [uploaded] = await uploader.upload(files.slice(0, 1), (file) =>
      image?.alt || altFromFileName(file)
    );
    if (uploaded) onChange(uploaded);
  }

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {image ? (
        <Thumb image={image} className={`${heightClass} w-full`}>
          <span className="absolute top-2 right-2 flex gap-1">
            <label
              className={cn(btn.icon, "relative size-7 bg-white hover:bg-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#7E0F0D]")}
              title={`Replace ${label.toLowerCase()}`}
            >
              <AdminIcon name="upload" size={14} color="#2A1215" />
              <span className="sr-only">Replace {label.toLowerCase()}</span>
              <input
                type="file"
                accept={ACCEPTED_IMAGE_TYPES}
                className="absolute size-px opacity-0"
                onChange={(event) => {
                  const files = Array.from(event.target.files ?? []);
                  event.target.value = "";
                  if (files.length > 0) void onFiles(files);
                }}
              />
            </label>
            <button
              type="button"
              className={cn(btn.icon, "size-7 bg-white hover:bg-white")}
              onClick={() => onChange(null)}
              aria-label={`Remove ${label.toLowerCase()}`}
            >
              <AdminIcon name="trash" size={14} color="#B42318" />
            </button>
          </span>
          {uploader.uploading ? (
            <span className="absolute inset-0 flex items-center justify-center bg-white/70 text-[12px] font-medium text-[#2A1215]">
              Uploading…
            </span>
          ) : null}
        </Thumb>
      ) : (
        <DropZone
          title="Add photo"
          icon="plus"
          iconSize={20}
          titleClassName="text-[13px] font-semibold"
          busy={uploader.uploading}
          className={`${heightClass} box-border p-3`}
          onFiles={(files) => void onFiles(files)}
        />
      )}
      <span className="text-[12px] text-[#7A5A5E]">{label}</span>
      <UploadError message={uploader.error} />
    </div>
  );
}
