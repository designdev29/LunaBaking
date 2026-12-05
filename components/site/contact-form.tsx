"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";

import { contactFormSchema } from "@/schemas/contact";

type Field = "name" | "email" | "phone" | "subject" | "message";
type Errors = Partial<Record<Field, string>>;
type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent"; message: string }
  | { kind: "failed"; message: string };

const EMPTY = { name: "", email: "", phone: "", subject: "", message: "" };

/** Field errors from Zod issues or the API's `errors: [{ field, message }]`. */
function toErrors(issues: { field: string; message: string }[]): Errors {
  const errors: Errors = {};
  for (const issue of issues) {
    const field = issue.field.split(".")[0] as Field;
    if (field in EMPTY && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}

/**
 * Enquiry form posting to the existing POST /api/contact, which keeps its
 * own validation, honeypot and rate limit. The same Zod schema runs here
 * first so mistakes show without a round trip.
 */
export function ContactForm({ whatsappHref }: { whatsappHref: string }) {
  const id = useId();
  const [values, setValues] = useState(EMPTY);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const set = (field: Field) => (event: { target: { value: string } }) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.kind === "sending") return;

    const payload = { ...values, honeypot };
    const parsed = contactFormSchema.safeParse(payload);
    if (!parsed.success) {
      const found = toErrors(parsed.error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })));
      setErrors(found);
      setStatus({ kind: "idle" });
      const first = (Object.keys(EMPTY) as Field[]).find((field) => found[field]);
      if (first) document.getElementById(`${id}-${first}`)?.focus();
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        errors?: { field: string; message: string }[];
      } | null;

      if (response.ok && body?.success) {
        setValues(EMPTY);
        setErrors({});
        setStatus({ kind: "sent", message: body.message ?? "Your enquiry has been sent successfully." });
        return;
      }
      if (response.status === 422 && body?.errors) setErrors(toErrors(body.errors));
      setStatus({
        kind: "failed",
        message:
          response.status === 422
            ? "Please check the highlighted fields."
            : body?.message ?? "Your enquiry could not be sent. Please try again later.",
      });
    } catch {
      setStatus({
        kind: "failed",
        message: "Your enquiry could not be sent. Check your connection and try again.",
      });
    }
  }

  if (status.kind === "sent") {
    return (
      <div role="status" className="flex flex-col items-center gap-4 py-6 text-center">
        <span className="script text-[40px]">thank you</span>
        <h3 className="display text-[36px]">{status.message}</h3>
        <p className="lede">We will get back to you soon. For a quicker reply, message us on WhatsApp.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <a className="btn" href={whatsappHref} target="_blank" rel="noopener noreferrer">
            WhatsApp Us
          </a>
          <button type="button" className="btn btn-outline" onClick={() => setStatus({ kind: "idle" })}>
            Send another message
          </button>
        </div>
      </div>
    );
  }

  const field = (name: Field, label: string, input: ReactNode, hint?: string) => (
    <div className="flex flex-col gap-2 text-left">
      <label htmlFor={`${id}-${name}`} className="text-[14px] font-semibold text-merlot">
        {label}
        {hint ? <span className="font-normal text-muted-ink"> {hint}</span> : null}
      </label>
      {input}
      {errors[name] ? (
        <p id={`${id}-${name}-error`} className="m-0 text-[13px] text-destructive">
          {errors[name]}
        </p>
      ) : null}
    </div>
  );

  const control = (name: Field) => ({
    id: `${id}-${name}`,
    name,
    value: values[name],
    onChange: set(name),
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
    className: "field-input",
  });

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-5">
        {field("name", "Your name", <input {...control("name")} type="text" autoComplete="name" required maxLength={120} />)}
        {field("email", "Email", <input {...control("email")} type="email" autoComplete="email" required maxLength={254} />)}
        {field(
          "phone",
          "Phone",
          <input {...control("phone")} type="tel" autoComplete="tel" inputMode="tel" maxLength={30} />,
          "(optional)"
        )}
        {field(
          "subject",
          "Subject",
          <input
            {...control("subject")}
            type="text"
            required
            maxLength={160}
            placeholder="e.g. Fondant cake class"
          />
        )}
      </div>
      {field(
        "message",
        "Message",
        <textarea {...control("message")} required maxLength={5000} rows={6} className="field-input min-h-[160px] resize-y" />
      )}

      {/* Honeypot: hidden from people, filled in by bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Leave this field empty</label>
        <input
          id={`${id}-website`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      {status.kind === "failed" ? (
        <p role="alert" className="m-0 rounded-2xl border-[1.5px] border-destructive/40 bg-white px-5 py-3 text-[14px] text-destructive">
          {status.message}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn" disabled={status.kind === "sending"}>
          {status.kind === "sending" ? "Sending…" : "Send Enquiry"}
        </button>
        <span className="text-[13px] text-muted-ink">We reply by email or phone.</span>
      </div>
    </form>
  );
}
