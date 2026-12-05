
import { NextResponse } from "next/server";

export function successResponse<T>(
  data: T,
  message = "Request successful",
  status = 200
) {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
    },
    { status }
  );
}

export function errorResponse(
  message: string,
  status = 400,
  errors?: unknown
) {
  return NextResponse.json(
    {
      success: false,
      message,
      ...(errors !== undefined ? { errors } : {}),
    },
    { status }
  );
}

export function handleApiError(error: unknown) {
  console.error("API error:", error);

  return errorResponse(
    "An unexpected error occurred",
    500
  );
}
