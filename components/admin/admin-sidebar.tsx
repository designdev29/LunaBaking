"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, use, useEffect, useRef, useState } from "react";

import { logoutAction } from "@/app/admin/actions";
import { adminNav, type AdminNavCounts } from "@/lib/admin/navigation";
import { AdminIcon } from "./admin-icon";

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Brand block: 64px tall, matching the top header height. */
function SidebarBrand() {
  return (
    <div className="flex h-16 flex-none items-center gap-2.5 border-b border-[#ECE2D9] px-5">
      <span
        aria-hidden="true"
        className="flex size-8 flex-none items-center justify-center rounded-lg bg-[#7E0F0D] font-[Georgia,serif] text-[18px] text-[#FFBEC5] italic"
      >
        L
      </span>
      <span className="flex flex-col leading-[1.25]">
        <strong className="text-[14px] font-bold">Luna Baking Academy</strong>
        <span className="text-[12px] text-[#7A5A5E]">Content admin</span>
      </span>
    </div>
  );
}

const footerItemClass =
  "flex h-[38px] w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-[#2A1215] no-underline transition-colors hover:bg-[#FBF5EF] hover:text-[#2A1215]";

/** Sidebar item counts, streamed from the server (null = not shown). */
type CountsPromise = Promise<AdminNavCounts | null>;

/** Reads the current URL to highlight the active link, and the item counts. */
function ActiveNavLinks({ counts, onNavigate }: { counts: CountsPromise; onNavigate?: () => void }) {
  return <NavLinks pathname={usePathname()} counts={use(counts)} onNavigate={onNavigate} />;
}

function NavLinks({
  pathname,
  counts,
  onNavigate,
}: {
  /** null while the URL is not known yet (Suspense fallback). */
  pathname: string | null;
  /** null while loading or when the counts could not be read. */
  counts: AdminNavCounts | null;
  onNavigate?: () => void;
}) {
  return (
    <>
      {adminNav.map((group) => (
        <div key={group.label ?? "main"} className="flex flex-col gap-0.5">
          {group.label ? (
            <span className="px-3 pt-3.5 pb-1.5 text-[11px] font-semibold tracking-[0.08em] text-[#A08286]">
              {group.label}
            </span>
          ) : null}
          {group.items.map((item) => {
            const active = pathname !== null && isActive(pathname, item.href);
            const count = item.countKey && counts ? counts[item.countKey] : null;
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`flex h-[38px] items-center gap-3 rounded-lg px-3 no-underline transition-colors ${
                  active
                    ? "bg-[#FFF1F2] font-semibold text-[#7E0F0D] hover:text-[#7E0F0D]"
                    : "font-medium text-[#2A1215] hover:bg-[#FBF5EF] hover:text-[#2A1215]"
                }`}
              >
                <AdminIcon
                  name={item.icon}
                  size={18}
                  color={active ? "#7E0F0D" : "#8F7175"}
                />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {count !== null ? (
                  <span
                    className={`flex-none text-[12px] tabular-nums ${
                      active ? "font-semibold text-[#7E0F0D]" : "font-medium text-[#A08286]"
                    }`}
                  >
                    <span aria-hidden="true">{count}</span>
                    <span className="sr-only"> ({count} {count === 1 ? "item" : "items"})</span>
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      ))}
    </>
  );
}

function SidebarContent({
  counts,
  websiteHref,
  onNavigate,
}: {
  counts: CountsPromise;
  /** The public website (configured address), opened by "View website". */
  websiteHref: string;
  onNavigate?: () => void;
}) {
  return (
    <>
      <SidebarBrand />

      <nav aria-label="Admin" className="flex flex-col gap-0.5 px-3 py-4">
        {/* usePathname() is request data on dynamic routes (e.g. /admin/courses/[id]),
            so it must sit inside Suspense with Cache Components enabled. */}
        <Suspense fallback={<NavLinks pathname={null} counts={null} onNavigate={onNavigate} />}>
          <ActiveNavLinks counts={counts} onNavigate={onNavigate} />
        </Suspense>
      </nav>

      <div className="mt-auto flex flex-col gap-0.5 border-t border-[#ECE2D9] px-3 py-4">
        <a
          href={websiteHref}
          target="_blank"
          rel="noopener noreferrer"
          className={footerItemClass}
        >
          <AdminIcon name="external" size={18} color="#7A5A5E" />
          View website
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <form action={logoutAction}>
          <button type="submit" className={footerItemClass}>
            <AdminIcon name="logout" size={18} color="#7A5A5E" />
            Logout
          </button>
        </form>
      </div>
    </>
  );
}

/**
 * Fixed 232px sidebar shown from the lg breakpoint up. The aside keeps its
 * column; the panel is fixed to the screen's full height (fixed + top/bottom
 * rather than 100dvh, which is too tall when large screens zoom the page).
 */
export function AdminSidebar({ counts, websiteHref }: { counts: CountsPromise; websiteHref: string }) {
  return (
    <aside className="hidden w-[232px] flex-none lg:block">
      <div className="fixed inset-y-0 left-0 flex w-[232px] flex-col overflow-y-auto border-r border-[#ECE2D9] bg-white">
        <SidebarContent counts={counts} websiteHref={websiteHref} />
      </div>
    </aside>
  );
}

/** Menu button + slide-in drawer for tablet and mobile (below lg). */
export function AdminMobileNav({ counts, websiteHref }: { counts: CountsPromise; websiteHref: string }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const trigger = triggerRef.current;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="admin-mobile-nav"
        aria-label="Open menu"
        className="-ml-1.5 flex size-9 flex-none cursor-pointer items-center justify-center rounded-lg text-[#2A1215] transition-colors hover:bg-[#F7EEE6] lg:hidden"
      >
        <AdminIcon name="menu" size={20} />
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-[rgb(42_18_21/0.4)]"
          />
          <div
            id="admin-mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label="Admin menu"
            className="absolute inset-y-0 left-0 flex w-[272px] max-w-[85vw] flex-col overflow-y-auto border-r border-[#ECE2D9] bg-white shadow-[0_20px_60px_rgba(61,13,17,0.18)]"
          >
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute top-4 right-3 flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#7A5A5E] transition-colors hover:bg-[#F7EEE6] hover:text-[#2A1215]"
            >
              <AdminIcon name="close" size={18} />
            </button>
            <SidebarContent counts={counts} websiteHref={websiteHref} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
    </>
  );
}
