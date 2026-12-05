import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";

import { LoginForm } from "./login-form";

/* The admin area uses Inter (AdminLogin.dc.html / Admin.dc.html), not the
   public site's Figtree / Instrument Serif pairing. */
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

/** Errors Auth.js may append to the sign-in page URL (?error=…). */
function messageForAuthError(code: string | undefined): string | undefined {
  if (!code) return undefined;
  if (code === "CredentialsSignin") return "Incorrect email or password.";
  return "We couldn't sign you in. Please try again.";
}

/**
 * Reads the URL query (runtime data) inside <Suspense> so the rest of the
 * page can still be prerendered with Cache Components enabled.
 */
async function LoginFormWithParams({
  searchParams,
}: {
  searchParams: PageProps<"/admin/login">["searchParams"];
}) {
  const params = await searchParams;
  const callbackUrl =
    typeof params.callbackUrl === "string" ? params.callbackUrl : undefined;
  const errorCode =
    typeof params.error === "string" ? params.error : undefined;

  return (
    <LoginForm
      callbackUrl={callbackUrl}
      initialError={messageForAuthError(errorCode)}
    />
  );
}

export default function AdminLoginPage({
  searchParams,
}: PageProps<"/admin/login">) {
  return (
    <main
      className={`${inter.className} flex min-h-dvh flex-1 items-center justify-center bg-[#EFE7DF] p-6 text-[#2A1215]`}
    >
      <Suspense fallback={<LoginForm />}>
        <LoginFormWithParams searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
