
import { z } from "zod";
import { errorResponse } from "@/lib/api/response";

export async function validateRequestBody<T extends z.ZodType>(
  request: Request,
  schema: T,
  maxBytes?: number
) {
  // Quickly reject requests declaring an oversized body.
  const contentLength = request.headers.get("content-length");

  if (
    maxBytes !== undefined &&
    contentLength !== null &&
    Number(contentLength) > maxBytes
  ) {
    return {
      success: false as const,
      response: errorResponse("Request body is too large", 413),
    };
  }

  let body: unknown;

  try {
    const rawBody = await request.text();

    // Check actual body size, even when Content-Length is absent.
    if (
      maxBytes !== undefined &&
      new TextEncoder().encode(rawBody).byteLength > maxBytes
    ) {
      return {
        success: false as const,
        response: errorResponse("Request body is too large", 413),
      };
    }

    body = JSON.parse(rawBody);
  } catch {
    return {
      success: false as const,
      response: errorResponse("Invalid JSON request body", 400),
    };
  }

  const result = schema.safeParse(body);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));

    return {
      success: false as const,
      response: errorResponse("Validation failed", 422, errors),
    };
  }

  return {
    success: true as const,
    data: result.data,
  };
}
