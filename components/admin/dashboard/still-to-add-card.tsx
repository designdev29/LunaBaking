import Link from "next/link";

import type { TodoItem } from "@/lib/admin/dashboard-data";
import { AdminIcon } from "../admin-icon";

export function StillToAddCard({ items }: { items: TodoItem[] }) {
  const headingId = "still-to-add-heading";

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-[14px] border border-[#ECE2D9] bg-white"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[#ECE2D9] px-6 py-4">
        <h2 id={headingId} className="m-0 text-[15px] font-semibold">
          Still to add
        </h2>
        <span className="inline-flex h-[22px] items-center rounded-md bg-[#FFF1D6] px-[9px] text-[12px] font-medium whitespace-nowrap text-[#8A5A05]">
          {items.length} {items.length === 1 ? "item" : "items"}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="m-0 px-6 py-4 text-[13px] text-[#7A5A5E]">
          Everything is filled in.
        </p>
      ) : (
        <ul className="m-0 list-none p-0">
          {items.map((item, index) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className={`group flex items-center gap-4 px-6 py-3 text-[#2A1215] no-underline transition-colors hover:bg-[#FBF5EF] hover:text-[#2A1215] ${
                  index === 0 ? "" : "border-t border-[#F1E8E0]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="flex size-6 flex-none items-center justify-center rounded-full bg-[#FFF1D6]"
                >
                  <AdminIcon name="alert" size={14} color="#B46A08" />
                </span>
                <span className="flex flex-1 flex-col gap-0.5">
                  <span className="font-medium">{item.title}</span>
                  <span className="text-[12px] leading-[1.45] text-[#7A5A5E]">
                    {item.sectionLabel}
                  </span>
                </span>
                <span className="text-[13px] font-medium text-[#7E0F0D] group-hover:underline group-hover:underline-offset-2">
                  Add
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
