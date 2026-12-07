import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

import { emphasisParts } from "@/lib/public/text";
import type { LinkButton, PublicImage } from "@/lib/public/types";
import { cn } from "@/lib/utils";
import { zoomSizes } from "@/lib/zoom";

/* ------------------------------------------------------------------ */
/* Type                                                                */
/* ------------------------------------------------------------------ */

/** Heading text with the design's italic emphasis (see emphasisParts). */
export function Emph({ text, plain = false }: { text: string; plain?: boolean }) {
  if (plain) return <>{text.replace(/\*([^*]+)\*/g, "$1")}</>;
  return (
    <>
      {emphasisParts(text).map((part, index) =>
        part.em ? <em key={index}>{part.text}</em> : <span key={index}>{part.text}</span>
      )}
    </>
  );
}

/** Breadcrumb: Home / … / current page. */
export function Crumb({
  items,
  className = "",
}: {
  items: { label: string; href?: string }[];
  className?: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className={cn("crumb", className)}>
      <ol className="m-0 flex list-none flex-wrap gap-x-1.5 p-0">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex min-w-0 gap-1.5 [overflow-wrap:anywhere]">
            {index > 0 ? <span aria-hidden="true">/</span> : null}
            {item.href ? (
              <Link href={item.href}>{item.label}</Link>
            ) : (
              <span aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Links and buttons                                                   */
/* ------------------------------------------------------------------ */

const isExternal = (href: string) => /^(https?:|mailto:|tel:)/i.test(href);

/** Internal links use next/link; web links open in a new tab. */
export function SmartLink({
  href,
  className,
  style,
  children,
  ...rest
}: {
  href: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  "aria-label"?: string;
}) {
  if (isExternal(href)) {
    const web = /^https?:/i.test(href);
    return (
      <a
        href={href}
        className={className}
        style={style}
        {...(web ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...rest}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} style={style} {...rest}>
      {children}
    </Link>
  );
}

export type ButtonTone = "solid" | "outline" | "flamingo";

const toneClass: Record<ButtonTone, string> = {
  solid: "btn",
  outline: "btn btn-outline",
  flamingo: "btn btn-flamingo",
};

export function ButtonLink({
  href,
  tone = "solid",
  className = "",
  children,
  "aria-label": ariaLabel,
}: {
  href: string;
  tone?: ButtonTone;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
}) {
  return (
    <SmartLink href={href} className={cn(toneClass[tone], className)} aria-label={ariaLabel}>
      {children}
    </SmartLink>
  );
}

/** A row of admin-managed buttons: first solid, the rest outlined. */
export function ButtonRow({
  buttons,
  className = "",
  first = "solid",
  rest = "outline",
}: {
  buttons: LinkButton[];
  className?: string;
  first?: ButtonTone;
  rest?: ButtonTone;
}) {
  if (buttons.length === 0) return null;
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      {buttons.map((button, index) => (
        <ButtonLink key={`${button.href}-${index}`} href={button.href} tone={index === 0 ? first : rest}>
          {button.label}
        </ButtonLink>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Images                                                              */
/* ------------------------------------------------------------------ */

const optimisable = (url: string) => url.startsWith("/") || url.startsWith("https://res.cloudinary.com/");

/**
 * Fills its (positioned, sized) parent with a cover-cropped photo. Local
 * and Cloudinary photos are optimised by next/image.
 */
export function FillImage({
  image,
  sizes,
  priority = false,
  className = "",
}: {
  image: PublicImage;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={image.url}
      alt={image.alt}
      fill
      sizes={zoomSizes(sizes)}
      priority={priority}
      unoptimized={!optimisable(image.url)}
      className={cn("object-cover", className)}
    />
  );
}

/** Dashed placeholder from the references, for a missing photo. */
export function PhotoPlaceholder({
  label,
  className = "",
  biscuit = false,
}: {
  label: string;
  className?: string;
  biscuit?: boolean;
}) {
  return (
    <div role="img" aria-label={label} className={cn("ph", biscuit && "ph-biscuit", className)}>
      <span aria-hidden="true">{label}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Decorative pieces                                                   */
/* ------------------------------------------------------------------ */

const STARBURST_POINTS =
  "100.0,50.0 93.2,58.6 96.2,69.1 86.6,74.4 85.4,85.4 74.4,86.6 69.1,96.2 58.6,93.2 50.0,100.0 41.4,93.2 30.9,96.2 25.6,86.6 14.6,85.4 13.4,74.4 3.8,69.1 6.8,58.6 0.0,50.0 6.8,41.4 3.8,30.9 13.4,25.6 14.6,14.6 25.6,13.4 30.9,3.8 41.4,6.8 50.0,0.0 58.6,6.8 69.1,3.8 74.4,13.4 85.4,14.6 86.6,25.6 96.2,30.9 93.2,41.4";

export function Starburst({
  fill = "#7E0F0D",
  className = "",
  children,
}: {
  fill?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 size-full">
        <polygon fill={fill} points={STARBURST_POINTS} />
      </svg>
      <div className="relative">{children}</div>
    </div>
  );
}

/** Scalloped edge where a dark band begins. */
export function Scallop({ color, id }: { color: string; id: string }) {
  return (
    <svg aria-hidden="true" width="100%" height="22" className="block">
      <defs>
        <pattern id={id} width="44" height="22" patternUnits="userSpaceOnUse">
          <circle cx="22" cy="22" r="22" fill={color} />
        </pattern>
      </defs>
      <rect width="100%" height="22" fill={`url(#${id})`} />
    </svg>
  );
}

/** Flamingo "postage stamp" frame with a dashed inner border. */
export function StampFrame({
  children,
  className = "",
  innerClassName = "",
  pad = "p-[18px]",
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  pad?: string;
}) {
  return (
    <div className={cn("rounded-[6px] bg-flamingo", pad, className)}>
      <div className={cn("rounded-[2px] border-[1.5px] border-dashed border-rubi", innerClassName)}>
        {children}
      </div>
    </div>
  );
}

/** Dashed-rule info notes ("Orders via WhatsApp · Pickup from the academy"). */
export function InfoNotes({
  items,
  className = "",
}: {
  items: { icon: ReactNode; label: string }[];
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "rule-dashed m-0 mt-1 flex list-none flex-wrap gap-x-7 gap-y-2.5 border-y-[1.5px] px-0 py-3.5 text-[15px] font-medium text-rubi",
        className
      )}
    >
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2.5">
          {item.icon}
          {item.label}
        </li>
      ))}
    </ul>
  );
}

/** Non-clickable tag ("IN PERSON"). */
export function Tag({
  children,
  tone = "rubi",
  className = "",
}: {
  children: ReactNode;
  tone?: "rubi" | "crudo" | "petal";
  className?: string;
}) {
  const tones = {
    rubi: "bg-rubi text-crudo",
    crudo: "bg-crudo text-rubi",
    petal: "bg-petal text-rubi",
  };
  return (
    <span
      className={cn(
        "rounded-[4px] px-2.5 py-1.5 text-[11px] leading-none font-semibold tracking-[0.14em] uppercase",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Empty and error states                                              */
/* ------------------------------------------------------------------ */

/** Dashed note shown when a list has nothing published yet. */
export function EmptyState({
  title,
  children,
  action,
  className = "",
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-4 rounded-[28px] border-[1.5px] border-dashed border-rubi/40 bg-white/60 px-6 py-14 text-center",
        className
      )}
    >
      <p className="script m-0 text-[34px]">coming soon</p>
      <h3 className="display text-[34px]">{title}</h3>
      {children ? <p className="lede mx-auto max-w-[520px]">{children}</p> : null}
      {action}
    </div>
  );
}

/** Shown when published content could not be loaded. */
export function LoadError({ what, className = "" }: { what: string; className?: string }) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center gap-4 rounded-[28px] border-[1.5px] border-dashed border-rubi/40 px-6 py-14 text-center",
        className
      )}
    >
      <h3 className="display text-[34px]">We couldn&apos;t load {what}</h3>
      <p className="lede mx-auto max-w-[520px]">
        Please refresh the page in a moment. You can also call or WhatsApp us — we are happy to help.
      </p>
      <a href="" className="btn btn-outline">
        Refresh the page
      </a>
    </div>
  );
}
