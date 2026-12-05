
import { createHash } from "crypto";
import { NextResponse } from "next/server";

import { connectDB } from "@/lib/db";
import { sendContactNotification } from "@/lib/email";
import { validateRequestBody } from "@/lib/api/validate";
import {
  errorResponse,
  handleApiError,
} from "@/lib/api/response";
import { checkRateLimit } from "@/lib/api/rate-limit";
import { contactFormSchema } from "@/schemas/contact";

export async function POST(request: Request) {
  try {
    const validation = await validateRequestBody(
      request,
      contactFormSchema,
      16 * 1024
    );

    if (!validation.success) {
      return validation.response;
    }

    // Honeypot protection.
    if (validation.data.honeypot?.trim()) {
      return NextResponse.json(
        {
          success: true,
          message: "Your enquiry has been sent successfully.",
        },
        {
          status: 200,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    const { honeypot, ...contactData } = validation.data;

    await connectDB();

    // Identify the visitor.
    const forwardedFor = request.headers.get("x-forwarded-for");
    const realIp = request.headers.get("x-real-ip");

    const ip =
      forwardedFor?.split(",")[0]?.trim() ||
      realIp?.trim() ||
      "local-development";

    // Hash the IP before storing it.
    const hashedIp = createHash("sha256")
      .update(ip)
      .digest("hex");

    // Five submissions per 15-minute window.
    const rateLimit = await checkRateLimit({
      key: `contact:${hashedIp}`,
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Too many enquiries. Please try again after 15 minutes.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(
              rateLimit.retryAfterSeconds
            ),
            "Cache-Control": "no-store",
          },
        }
      );
    }

    const emailResult =
      await sendContactNotification(contactData);

    if (!emailResult?.id) {
      return errorResponse(
        "Unable to send your enquiry. Please try again later.",
        502
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Your enquiry has been sent successfully.",
        data: {
          emailSent: true,
          remainingSubmissions: rateLimit.remaining,
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
