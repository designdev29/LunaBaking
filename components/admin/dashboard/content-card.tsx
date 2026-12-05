import Link from "next/link";

import type { ContentSummary } from "@/lib/admin/dashboard-data";
import { adminSections } from "@/lib/admin/navigation";
import { AdminIcon } from "../admin-icon";

/** One "What you can edit" card: what it is, where it shows, how many, Edit. */
export function ContentCard({ item }: { item: ContentSummary }) {
  return (
    <Link
      href={item.href}
      className="group flex w-full flex-col gap-3.5 rounded-[14px] border border-[#ECE2D9] bg-white p-5 text-[#2A1215] no-underline transition-[border-color,box-shadow] hover:border-[#E8B9BE] hover:text-[#2A1215] hover:shadow-[0_6px_18px_rgba(126,15,13,0.07)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E0F0D]"
    >
      <span aria-hidden="true" className="flex size-[52px] items-center justify-center rounded-[14px] bg-[#FFF1F2]">
        <AdminIcon name={adminSections[item.key].icon} size={30} color="#7E0F0D" duo />
      </span>

      <span className="flex flex-col gap-1">
        <strong className="text-[15px] font-bold">{item.title}</strong>
        <span className="text-[12px] leading-[1.45] text-[#7A5A5E]">
          <span className="font-medium text-[#5E3237]">Shows on:</span> {item.showsOn}
        </span>
      </span>

      <span className="mt-auto flex items-end justify-between gap-3 border-t border-[#F1E8E0] pt-3 text-[13px]">
        <span className="flex min-w-0 flex-col">
          <span className="font-semibold text-[#2A1215]">{item.count}</span>
          {item.detail ? <span className="text-[12px] text-[#7A5A5E]">{item.detail}</span> : null}
        </span>
        <span className="inline-flex flex-none items-center gap-1 font-medium text-[#7E0F0D] group-hover:underline group-hover:underline-offset-2">
          Edit
          <span aria-hidden="true">→</span>
        </span>
      </span>
    </Link>
  );
}
