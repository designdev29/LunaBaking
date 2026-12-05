import { cn } from "@/lib/utils";

import { Card } from "./primitives";

/** Loading placeholders shown while a page's data streams in. */

function Bar({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("block animate-pulse rounded-md bg-[#F3E9E1]", className)}
    />
  );
}

function Busy({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-label={label} className="flex flex-col gap-6">
      {children}
    </div>
  );
}

/** Two-column .sec rows inside one card (Homepage, About, Contact, editors). */
export function EditorSkeleton({ rows = 3, label = "Loading content" }: { rows?: number; label?: string }) {
  return (
    <Busy label={label}>
      <Card>
        <div className="px-6 py-1">
          {Array.from({ length: rows }, (_, index) => (
            <div
              key={index}
              className="flex flex-wrap gap-x-10 gap-y-4 border-t border-[#F1E8E0] py-6 first:border-t-0"
            >
              <div className="flex max-w-[280px] flex-[1_1_200px] flex-col gap-2">
                <Bar className="h-4 w-28" />
                <Bar className="h-3 w-44" />
              </div>
              <div className="flex flex-[3_1_400px] flex-col gap-4">
                <Bar className="h-3 w-24" />
                <Bar className="h-10 w-full" />
                <Bar className="h-3 w-24" />
                <Bar className="h-[92px] w-full" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </Busy>
  );
}

/** Table rows (Courses, Blog, Testimonials). */
export function TableSkeleton({ rows = 5, label = "Loading list" }: { rows?: number; label?: string }) {
  return (
    <Busy label={label}>
      <Card className="overflow-hidden">
        <div className="h-[38px] bg-[#FBF7F2]" />
        {Array.from({ length: rows }, (_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 border-t border-[#F1E8E0] px-6 py-3"
          >
            <Bar className="h-10 w-12" />
            <div className="flex flex-1 flex-col gap-2">
              <Bar className="h-3.5 w-1/3" />
              <Bar className="h-3 w-16" />
            </div>
            <Bar className="h-6 w-16" />
          </div>
        ))}
      </Card>
    </Busy>
  );
}

/** Photo cards (Gallery). */
export function GridSkeleton({ items = 8, label = "Loading photos" }: { items?: number; label?: string }) {
  return (
    <Busy label={label}>
      <Card className="h-[140px] animate-pulse">{null}</Card>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4">
        {Array.from({ length: items }, (_, index) => (
          <Card key={index} className="overflow-hidden">
            <Bar className="h-[130px] rounded-none" />
            <div className="flex flex-col gap-2 p-3">
              <Bar className="h-[34px] w-full" />
              <Bar className="h-[22px] w-20" />
            </div>
          </Card>
        ))}
      </div>
    </Busy>
  );
}
