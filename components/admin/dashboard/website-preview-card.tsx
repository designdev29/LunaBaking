import Image from "next/image";

import type { SiteStatus } from "@/lib/admin/dashboard-data";
import { AdminIcon } from "../admin-icon";
import websitePreview from "@/public/images/admin/website-preview.png";
import { zoomSizes } from "@/lib/zoom";

const btnBase =
  "inline-flex h-[38px] items-center justify-center gap-2 rounded-lg border px-4 text-[14px] font-medium whitespace-nowrap no-underline transition-colors";

export function WebsitePreviewCard({ site }: { site: SiteStatus }) {
  return (
    <section
      aria-label="Your website"
      className="flex flex-wrap overflow-hidden rounded-[14px] border border-[#ECE2D9] bg-white"
    >
      {/* Browser-window style preview of the homepage */}
      <div
        aria-hidden="true"
        className="flex flex-[1_1_289px] items-center justify-center border-r border-[#ECE2D9] bg-[#FFF4EB] p-6"
      >
        <div className="w-full max-w-[260px] overflow-hidden rounded-[10px] bg-white shadow-[0_10px_30px_rgba(61,13,17,0.12)]">
          <div className="flex h-[18px] items-center gap-1 bg-[#F3E9E1] px-2">
            <span className="size-1.5 rounded-full bg-[#E2B4B9]" />
            <span className="size-1.5 rounded-full bg-[#E2B4B9]" />
            <span className="size-1.5 rounded-full bg-[#E2B4B9]" />
          </div>
          <div className="relative h-[148px]">
            <Image
              src={websitePreview}
              alt=""
              fill
              sizes={zoomSizes("260px")}
              placeholder="blur"
              className="object-cover object-center"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-[1_1_268px] flex-col gap-3.5 p-6">
        {site.domain ? (
          <span className="inline-flex h-[22px] items-center gap-1.5 self-start rounded-md bg-[#E7F4EC] px-[9px] text-[12px] font-medium whitespace-nowrap text-[#1F6B3A]">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#1F9D55]" />
            {site.label}
          </span>
        ) : (
          <span className="inline-flex h-[22px] items-center gap-1.5 self-start rounded-md bg-[#F7EEE6] px-[9px] text-[12px] font-medium whitespace-nowrap text-[#7A5A5E]">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#B9A29A]" />
            {site.label}
          </span>
        )}

        <div className="flex flex-col gap-1">
          <strong className="text-[16px] font-bold break-all">{site.domain ?? "Your website"}</strong>
          <span className="text-[13px] leading-[1.5] text-[#7A5A5E]">
            Page designs, headings and fixed text are managed in the website code. Everything listed below is
            yours to update here.
          </span>
        </div>

        <div className="mt-auto flex flex-wrap gap-2">
          <a
            href={site.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btnBase} border-[#7E0F0D] bg-[#7E0F0D] text-white hover:bg-[#5E0B0A] hover:text-white`}
          >
            View website
            <AdminIcon name="external" size={15} color="currentColor" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
