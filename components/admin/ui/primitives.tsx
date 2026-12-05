import { cn } from "@/lib/utils";
import Link from "next/link";
import type { ReactNode } from "react";

import { AdminIcon, type AdminIconName } from "../admin-icon";
import { btn, cardClass, chipClass, helpClass } from "./styles";

/* ------------------------------------------------------------------ */
/* Page header: h1 24/700 + 14px help, actions bottom-aligned right    */
/* ------------------------------------------------------------------ */

type PageHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  /** "← Back to courses" link above the title (course/blog editors). */
  back?: { href: string; label: string };
  actions?: ReactNode;
};

export function PageHeader({
  title,
  description,
  back,
  actions,
}: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1.5">
        {back ? (
          <Link
            href={back.href}
            className="self-start text-[13px] text-[#7A5A5E] no-underline hover:text-[#2A1215] hover:underline"
          >
            ← {back.label}
          </Link>
        ) : null}
        <h1 className="m-0 text-[24px] font-bold">{title}</h1>
        {description ? (
          <p className={`${helpClass} text-[14px]`}>{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Cards and editor sections (.card / .cb / .sec / .sl / .sr)          */
/* ------------------------------------------------------------------ */

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn(cardClass, className)}>{children}</div>;
}

/** .ch — card header with title and optional right side. */
export function CardHeader({
  title,
  description,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECE2D9] px-6 py-4">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="m-0 text-[15px] font-semibold">{title}</h2>
        {description ? <p className={helpClass}>{description}</p> : null}
      </div>
      {actions}
    </div>
  );
}

/** .cb — padded body that holds .sec rows. */
export function EditorCard({ children }: { children: ReactNode }) {
  return (
    <Card>
      <div className="px-5 py-1 sm:px-6">{children}</div>
    </Card>
  );
}

/**
 * .sec — two-column row: title + help on the left (max 280px),
 * fields on the right. Wraps to one column on narrow screens.
 */
export function EditorSection({
  title,
  description,
  danger = false,
  children,
  fieldsClassName = "gap-5",
}: {
  title: ReactNode;
  description?: ReactNode;
  danger?: boolean;
  children: ReactNode;
  fieldsClassName?: string;
}) {
  return (
    <section className="flex flex-wrap gap-x-10 gap-y-4 border-t border-[#F1E8E0] py-6 first:border-t-0">
      <div className="flex max-w-[280px] flex-[1_1_200px] flex-col gap-1.5">
        <h3
          className={`m-0 text-[14px] font-semibold ${danger ? "text-[#B42318]" : ""}`}
        >
          {title}
        </h3>
        {description ? (
          <p className="m-0 text-[13px] leading-normal text-[#7A5A5E]">
            {description}
          </p>
        ) : null}
      </div>
      <div
        className={`flex min-w-0 flex-[3_1_400px] flex-col ${fieldsClassName}`}
      >
        {children}
      </div>
    </section>
  );
}

/** .g2 — auto-fit two-up field grid. */
export function FieldGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-5">
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chips                                                               */
/* ------------------------------------------------------------------ */

const chipTones = {
  rubi: "bg-[#FFF1F2] text-[#7E0F0D]",
  biscuit: "bg-[#FBF2EA] text-[#6B4A3A]",
  green: "bg-[#E7F4EC] text-[#1F6B3A]",
  amber: "bg-[#FFF1D6] text-[#8A5A05]",
  grey: "bg-[#F7EEE6] text-[#7A5A5E]",
} as const;

export type ChipTone = keyof typeof chipTones;

export function Chip({
  tone = "rubi",
  children,
  className = "",
}: {
  tone?: ChipTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn(chipClass, chipTones[tone], className)}>
      {children}
    </span>
  );
}

/** Draft / published state of a document, from its Publication flags. */
export function PublicationChip({
  isLive,
  hasDraftChanges,
  className = "",
}: {
  isLive: boolean;
  hasDraftChanges: boolean;
  className?: string;
}) {
  if (!isLive) {
    return (
      <Chip tone="amber" className={className}>
        Draft
      </Chip>
    );
  }
  if (hasDraftChanges) {
    return (
      <Chip tone="amber" className={className}>
        Unpublished changes
      </Chip>
    );
  }
  return (
    <Chip tone="green" className={className}>
      Published
    </Chip>
  );
}

/* ------------------------------------------------------------------ */
/* Empty / error states                                                */
/* ------------------------------------------------------------------ */

/** Testimonials empty state from Admin.dc.html, reusable for any list. */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: AdminIconName;
  title: string;
  description: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Card className="flex flex-col items-center gap-3.5 px-6 py-14 text-center">
      <span
        aria-hidden="true"
        className="flex size-24 items-center justify-center rounded-full bg-[#FFF1F2]"
      >
        <AdminIcon name={icon} size={52} color="#7E0F0D" duo />
      </span>
      <strong className="text-[16px]">{title}</strong>
      <p className={`${helpClass} max-w-[380px] text-[14px]`}>{description}</p>
      {action}
    </Card>
  );
}

/** Shown when a page's data could not be loaded. */
export function LoadErrorState({ what }: { what: string }) {
  return (
    <Card className="flex flex-col items-center gap-3.5 px-6 py-14 text-center">
      <span
        aria-hidden="true"
        className="flex size-10 items-center justify-center rounded-full bg-[#FEF3F2]"
      >
        <AdminIcon name="alert" size={20} color="#B42318" />
      </span>
      <strong className="text-[16px]">We couldn&apos;t load {what}</strong>
      <p className={`${helpClass} max-w-[380px] text-[14px]`}>
        Check your internet connection and reload the page. If it keeps
        happening, the database may be unavailable.
      </p>
      <a href="" className={btn.secondary}>
        Reload page
      </a>
    </Card>
  );
}

/** Inline error banner for failed saves, with optional list of problems. */
export function ErrorBanner({
  message,
  details,
}: {
  message: string;
  details?: string[];
}) {
  return (
    <div
      role="alert"
      className="flex gap-3 rounded-xl border border-[#F3C7C2] bg-[#FEF3F2] px-4 py-3 text-[13px] leading-normal text-[#912018]"
    >
      <AdminIcon name="alert" size={18} color="#B42318" className="mt-px" />
      <div className="flex min-w-0 flex-col gap-1">
        <strong className="font-semibold">{message}</strong>
        {details && details.length > 0 ? (
          <ul className="m-0 list-disc pl-4">
            {details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

/** Note box (e.g. a not-yet-connected feature), styled like the consent box. */
export function NoteBox({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-[10px] bg-[#FBF7F2] p-3.5 text-[13px] leading-normal text-[#5E3237]">
      {children}
    </div>
  );
}
