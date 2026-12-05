/**
 * Browser-side helpers for the existing admin API routes (app/api/admin/*).
 *
 * Every route answers with `{ success, message, data?, errors? }`
 * (lib/api/response.ts, lib/api/validate.ts, upload routes).
 */

import type { ImageValue } from "./types";

export type ApiFieldError = { field: string; message: string };

export class AdminApiError extends Error {
  readonly status: number;
  readonly fieldErrors: ApiFieldError[];

  constructor(message: string, status: number, fieldErrors: ApiFieldError[]) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }

  /** Field path → first message, e.g. { "contact.googleMapsUrl": "…" }. */
  get fieldMap(): Record<string, string> {
    const map: Record<string, string> = {};
    for (const { field, message } of this.fieldErrors) {
      if (field && !(field in map)) map[field] = message;
    }
    return map;
  }
}

type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  data?: T;
  errors?: unknown;
};

function parseFieldErrors(errors: unknown): ApiFieldError[] {
  if (!Array.isArray(errors)) return [];
  return errors.flatMap((error) =>
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof error.message === "string"
      ? [
          {
            field:
              "field" in error && typeof error.field === "string"
                ? error.field
                : "",
            message: error.message,
          },
        ]
      : []
  );
}

async function request<T>(
  url: string,
  init: RequestInit & { json?: unknown } = {}
): Promise<T> {
  const { json, headers, ...rest } = init;

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers:
        json !== undefined
          ? { "Content-Type": "application/json", ...headers }
          : headers,
      body: json !== undefined ? JSON.stringify(json) : rest.body,
      cache: "no-store",
    });
  } catch {
    throw new AdminApiError(
      "Couldn't reach the server. Check your internet connection and try again.",
      0,
      []
    );
  }

  let payload: ApiEnvelope<T> | null = null;
  try {
    payload = (await response.json()) as ApiEnvelope<T>;
  } catch {
    // Non-JSON response (e.g. a proxy error page).
  }

  if (!response.ok || !payload?.success) {
    if (response.status === 401) {
      throw new AdminApiError(
        "Your session has ended. Log in again to keep working.",
        401,
        []
      );
    }
    throw new AdminApiError(
      payload?.message ?? "Something went wrong. Please try again.",
      response.status,
      parseFieldErrors(payload?.errors)
    );
  }

  return payload.data as T;
}

export const adminApi = {
  get: <T>(url: string) => request<T>(url),
  post: <T>(url: string, json?: unknown) =>
    request<T>(url, { method: "POST", json }),
  put: <T>(url: string, json: unknown) =>
    request<T>(url, { method: "PUT", json }),
  delete: <T>(url: string, json?: unknown) =>
    request<T>(url, { method: "DELETE", json }),
};

/* ------------------------------------------------------------------ */
/* Cloudinary uploads (POST /api/admin/upload)                         */
/* ------------------------------------------------------------------ */

/** Mirrors IMAGE_FOLDERS in schemas/image-upload.ts. */
export type ImageFolder =
  | "homepage"
  | "about"
  | "courses"
  | "gallery"
  | "testimonials"
  | "articles"
  | "cakes";

/** Mirrors MAX_IMAGE_SIZE / ALLOWED_IMAGE_TYPES in schemas/image-upload.ts. */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = "image/jpeg,image/png,image/webp";

/** Checks a file before upload so the user gets an instant, clear message. */
export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.split(",").includes(file.type)) {
    return `“${file.name}” isn't a JPG, PNG or WebP image.`;
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return `“${file.name}” is larger than 5 MB.`;
  }
  return null;
}

export async function uploadImage(
  file: File,
  folder: ImageFolder,
  alt = ""
): Promise<ImageValue> {
  const problem = validateImageFile(file);
  if (problem) throw new AdminApiError(problem, 422, []);

  const body = new FormData();
  body.append("file", file);
  body.append("folder", folder);

  const uploaded = await request<{ url: string; publicId: string }>(
    "/api/admin/upload",
    { method: "POST", body }
  );

  return { url: uploaded.url, publicId: uploaded.publicId, alt };
}

/**
 * Best-effort removal of images that are no longer referenced (after a
 * course, article, testimonial or gallery photo is deleted). The delete
 * route refuses images still in use, so failures are expected and ignored.
 */
export async function deleteImagesQuietly(publicIds: string[]): Promise<void> {
  await Promise.allSettled(
    publicIds
      .filter(Boolean)
      .map((publicId) =>
        adminApi.delete("/api/admin/upload/delete", { publicId })
      )
  );
}

/** Message for any thrown value. */
export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return "Something went wrong. Please try again.";
}
