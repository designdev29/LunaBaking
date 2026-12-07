"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useId, useRef, useState } from "react";

import { mainNav } from "@/lib/config";
import { cn } from "@/lib/utils";

import { CloseIcon, MenuIcon, SparkleIcon } from "./icons";

type HeaderContact = {
  phoneDisplay: string;
  phoneHref: string;
  whatsappHref: string;
};

const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

/** Hand-drawn oval around the current page (Header.dc.html). */
function ActiveMark() {
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 120 50"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -top-2 -right-3.5 -bottom-2 -left-3.5 h-[calc(100%+16px)] w-[calc(100%+28px)] overflow-visible"
        fill="none"
        stroke="#7E0F0D"
        strokeWidth="1.5"
        strokeLinecap="round"
      >
        <path
          d="M70 5C40 1 9 8 5 23c-4 15 24 23 57 22 31-1 54-9 53-23C114 9 90 3 61 4 47 4 34 7 25 12"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <SparkleIcon className="absolute -top-3 -right-5" />
    </>
  );
}

function DesktopLinks({ pathname }: { pathname: string | null }) {
  return (
    <>
      {mainNav.map((item) => {
        const active = pathname !== null && isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative inline-block px-0.5 py-1.5 no-underline hover:text-rubi",
              active ? "font-semibold text-rubi" : "text-merlot"
            )}
          >
            {active ? <ActiveMark /> : null}
            <span className="relative">{item.label}</span>
          </Link>
        );
      })}
    </>
  );
}

function ActiveDesktopLinks() {
  return <DesktopLinks pathname={usePathname()} />;
}

function MobileLinks({ pathname, onNavigate }: { pathname: string | null; onNavigate: () => void }) {
  return (
    <ul className="m-0 mb-7 flex list-none flex-col p-0">
      {mainNav.map((item) => {
        const active = pathname !== null && isActive(pathname, item.href);
        return (
          <li key={item.href} className="border-b border-dashed border-flamingo/25">
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-14 items-center justify-between font-serif text-[28px] no-underline",
                active ? "text-flamingo" : "text-crudo hover:text-flamingo"
              )}
            >
              {item.label}
              {active ? <SparkleIcon size={16} fill="#FFBEC5" stroke="#FFBEC5" /> : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ActiveMobileLinks({ onNavigate }: { onNavigate: () => void }) {
  return <MobileLinks pathname={usePathname()} onNavigate={onNavigate} />;
}

/**
 * Shared header: rubí contact bar, logo and navigation. Below 900px the
 * navigation becomes a full-screen merlot menu, as in Header.dc.html.
 */
export function HeaderFrame({ contact }: { contact: HeaderContact }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const headerRef = useRef<HTMLElement>(null);
  const close = () => setOpen(false);

  // The header sticks to the top of the screen. Its height is shared as
  // --site-header-h so anchor links and other sticky parts stop below it.
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const root = document.documentElement;
    const update = () => {
      // While the mobile menu fills the screen, keep the last header height.
      if (getComputedStyle(header).position !== "sticky") return;
      root.style.setProperty("--site-header-h", `${header.offsetHeight}px`);
    };
    update();
    // A page opened at an anchor (/cakes#cakes) was scrolled before the
    // height was known: scroll to it again so it is not under the header.
    const target = window.location.hash ? document.getElementById(decodeURIComponent(window.location.hash.slice(1))) : null;
    target?.scrollIntoView({ block: "start" });
    const observer = new ResizeObserver(update);
    observer.observe(header);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--site-header-h");
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 900px)");
    const onResize = () => desktop.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [open]);

  return (
    <header
      ref={headerRef}
      // Stays put while pages fade (globals.css, "Page transitions").
      style={{ viewTransitionName: "site-header" }}
      className={cn(
        "z-[100] flex flex-col overflow-hidden border-b border-rubi/18 bg-crudo text-merlot",
        open ? "fixed inset-0 h-dvh" : "sticky top-0"
      )}
    >
      <div className="bg-rubi text-[13px] text-crudo">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 py-2">
          <span>In-person baking classes · Villukuri, Kanyakumari</span>
          <span className="flex flex-wrap gap-5">
            <a href={contact.phoneHref} className="font-medium text-crudo no-underline hover:underline">
              Call {contact.phoneDisplay}
            </a>
            <a
              href={contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-flamingo no-underline hover:underline"
            >
              Enquire on WhatsApp →
            </a>
          </span>
        </div>
      </div>

      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-2.5 py-3.5">
        <Link
          href="/"
          aria-label="Luna Baking Academy home"
          onClick={close}
          className="flex flex-col leading-none text-rubi no-underline"
        >
          <span className="font-script text-[44px] leading-none">Luna</span>
          <span className="-mt-0.5 text-[9.5px] font-semibold tracking-[0.3em]">BAKING ACADEMY</span>
        </Link>

        <nav
          aria-label="Main"
          className="hidden flex-[1_1_520px] flex-wrap justify-end gap-x-[30px] gap-y-3.5 py-2.5 pr-[18px] pl-3.5 text-[15px] whitespace-nowrap nav:flex"
        >
          <Suspense fallback={<DesktopLinks pathname={null} />}>
            <ActiveDesktopLinks />
          </Suspense>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? "Close menu" : "Open menu"}
          className="flex size-12 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-rubi bg-crudo p-0 text-rubi nav:hidden"
        >
          {open ? <CloseIcon size={20} /> : <MenuIcon size={22} />}
        </button>
      </div>

      {open ? (
        <nav
          id={menuId}
          aria-label="Main"
          className="wrap flex flex-1 flex-col overflow-y-auto bg-merlot pt-3 pb-7 nav:hidden"
        >
          <Suspense fallback={<MobileLinks pathname={null} onNavigate={close} />}>
            <ActiveMobileLinks onNavigate={close} />
          </Suspense>
          <a
            href={contact.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[52px] items-center justify-center rounded-full bg-flamingo text-[15px] font-semibold text-merlot no-underline"
          >
            Enquire on WhatsApp
          </a>
        </nav>
      ) : null}
    </header>
  );
}
