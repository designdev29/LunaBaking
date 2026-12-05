"use client";

import { useActionState, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";

import {
  loginAction,
  type LoginFieldErrors,
  type LoginState,
} from "./actions";

const initialState: LoginState = {};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(email: string, password: string): LoginFieldErrors {
  const errors: LoginFieldErrors = {};
  const trimmed = email.trim();

  if (!trimmed) errors.email = "Enter your email address.";
  else if (trimmed.length > 254 || !EMAIL_PATTERN.test(trimmed))
    errors.email = "Enter a valid email address.";

  if (!password) errors.password = "Enter your password.";
  else if (password.length > 128) errors.password = "Password is too long.";

  return errors;
}

/* Values from AdminLogin.dc.html */
const labelClass = "flex flex-col gap-1.5 text-[13px] font-medium";
const inputClass =
  "h-10 w-full rounded-[10px] border border-[#EADBD0] bg-[#FFFBF7] px-3 text-[14px] font-normal text-[#2A1215] focus-visible:outline-offset-2 aria-[invalid=true]:border-[#B42318] read-only:cursor-wait";
const fieldErrorClass = "m-0 text-[12px] font-normal text-[#B42318]";

type LoginFormProps = {
  callbackUrl?: string;
  /** Error passed back by Auth.js in the URL (e.g. ?error=CredentialsSignin). */
  initialError?: string;
};

export function LoginForm({ callbackUrl, initialError }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialState
  );

  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [formError, setFormError] = useState<string | undefined>(initialError);
  const [showPassword, setShowPassword] = useState(false);

  // Sync errors from each new server response (React "derive from props" pattern).
  const [lastState, setLastState] = useState(state);
  if (state !== lastState) {
    setLastState(state);
    setFieldErrors(state.fieldErrors ?? {});
    setFormError(state.error);
  }

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const id = useId();
  const headingId = `${id}-heading`;
  const passwordId = `${id}-password`;
  const emailErrorId = `${id}-email-error`;
  const passwordErrorId = `${id}-password-error`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget);
    const errors = validate(
      String(data.get("email") ?? ""),
      String(data.get("password") ?? "")
    );

    if (errors.email || errors.password) {
      event.preventDefault();
      setFieldErrors(errors);
      setFormError(undefined);
      (errors.email ? emailRef : passwordRef).current?.focus();
      return;
    }

    setFieldErrors({});
    setFormError(undefined);
  }

  function clearFieldError(field: keyof LoginFieldErrors) {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby={headingId}
      aria-busy={pending}
      className="flex w-full max-w-[380px] flex-col gap-[18px] rounded-[24px] border border-[#F0E4DA] bg-white p-9 shadow-[0_20px_60px_rgba(61,13,17,0.10)]"
    >
      {callbackUrl ? (
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
      ) : null}

      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-[14px] bg-[#7E0F0D] font-[Georgia,serif] text-[26px] text-[#FFBEC5] italic"
      >
        L
      </span>

      <div className="flex flex-col gap-1">
        <h1 id={headingId} className="m-0 text-[20px] font-semibold">
          Luna Baking Academy
        </h1>
        <p className="m-0 text-[14px] text-[#7A5A5E]">
          Sign in to manage the website content.
        </p>
      </div>

      <label className={labelClass}>
        Email
        <input
          ref={emailRef}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          maxLength={254}
          defaultValue={state.email ?? ""}
          readOnly={pending}
          onChange={() => clearFieldError("email")}
          aria-invalid={fieldErrors.email ? true : undefined}
          aria-describedby={fieldErrors.email ? emailErrorId : undefined}
          className={inputClass}
        />
        {fieldErrors.email ? (
          <span id={emailErrorId} className={fieldErrorClass}>
            {fieldErrors.email}
          </span>
        ) : null}
      </label>

      {/* Not wrapped in <label>: it contains the show/hide button. */}
      <div className={labelClass}>
        <label htmlFor={passwordId}>Password</label>
        <div className="relative">
          <input
            ref={passwordRef}
            id={passwordId}
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            autoCapitalize="none"
            spellCheck={false}
            required
            maxLength={128}
            readOnly={pending}
            onChange={() => clearFieldError("password")}
            aria-invalid={fieldErrors.password ? true : undefined}
            aria-describedby={
              fieldErrors.password ? passwordErrorId : undefined
            }
            className={`${inputClass} pr-10`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            aria-controls={passwordId}
            className="absolute top-1/2 right-1 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#7A5A5E] hover:bg-[#F7EEE6] hover:text-[#2A1215] focus-visible:outline-offset-2"
          >
            {showPassword ? (
              <EyeOff aria-hidden="true" className="size-4" />
            ) : (
              <Eye aria-hidden="true" className="size-4" />
            )}
          </button>
        </div>
        {fieldErrors.password ? (
          <span id={passwordErrorId} className={fieldErrorClass}>
            {fieldErrors.password}
          </span>
        ) : null}
      </div>

      <div aria-live="assertive" aria-atomic="true" className="contents">
        {formError ? (
          <p
            role="alert"
            className="m-0 rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-3 py-2 text-[13px] text-[#B42318]"
          >
            {formError}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="flex h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#7E0F0D] text-[14px] font-medium text-white hover:bg-[#5E0B0A] focus-visible:outline-offset-2 disabled:cursor-wait disabled:opacity-80 disabled:hover:bg-[#7E0F0D]"
      >
        {pending ? (
          <>
            <LoaderCircle
              aria-hidden="true"
              className="size-4 animate-spin motion-reduce:animate-none"
            />
            Signing in…
          </>
        ) : (
          "Sign in"
        )}
      </button>
    </form>
  );
}
