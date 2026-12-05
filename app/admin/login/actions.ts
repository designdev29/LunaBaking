"use server";

import { AuthError } from "next-auth";
import { z } from "zod";

import { signIn } from "@/auth";

export type LoginFieldErrors = {
  email?: string;
  password?: string;
};

export type LoginState = {
  /** Form-level error (invalid credentials, server problem). */
  error?: string;
  fieldErrors?: LoginFieldErrors;
  /** Echoed back so the email field keeps its value after a failed attempt. */
  email?: string;
};

const DEFAULT_REDIRECT = "/admin";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .max(254, "Email address is too long.")
    .pipe(z.email("Enter a valid email address.")),
  password: z
    .string()
    .min(1, "Enter your password.")
    .max(128, "Password is too long."),
});

/**
 * Only allow redirects back into the admin area of this site, never to an
 * external URL or back to the login page itself.
 */
function safeRedirect(value: FormDataEntryValue | null): string {
  if (typeof value !== "string") return DEFAULT_REDIRECT;
  if (!value.startsWith("/admin") || value.startsWith("//")) {
    return DEFAULT_REDIRECT;
  }
  if (value === "/admin/login" || value.startsWith("/admin/login?")) {
    return DEFAULT_REDIRECT;
  }
  return value;
}

export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const rawEmail = formData.get("email");
  const email = typeof rawEmail === "string" ? rawEmail.trim() : "";

  const parsed = loginSchema.safeParse({
    email: rawEmail ?? "",
    password: formData.get("password") ?? "",
  });

  if (!parsed.success) {
    const fieldErrors: LoginFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if ((key === "email" || key === "password") && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { fieldErrors, email };
  }

  try {
    // Uses the existing Auth.js credentials provider configured in auth.ts.
    // On success this throws a Next.js redirect, which must not be caught.
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: safeRedirect(formData.get("callbackUrl")),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return {
          error: "Incorrect email or password.",
          email,
        };
      }
      return {
        error:
          "We couldn't sign you in right now. Please try again in a moment.",
        email,
      };
    }
    throw error;
  }

  return {};
}
