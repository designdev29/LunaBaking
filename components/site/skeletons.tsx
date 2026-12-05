import { cn } from "@/lib/utils";

/* Loading placeholders shown while published content streams in. */

export function Bone({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-2xl bg-biscuit/70", className)} />;
}

function Loading({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-live="polite" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** Heading + paragraphs. */
export function TextSkeleton({ lines = 3, className = "" }: { lines?: number; className?: string }) {
  return (
    <Loading label="Loading…" className={cn("flex flex-col gap-4", className)}>
      <Bone className="h-4 w-40 rounded-full" />
      <Bone className="h-16 w-full max-w-[560px]" />
      {Array.from({ length: lines }, (_, index) => (
        <Bone key={index} className={cn("h-4 rounded-full", index === lines - 1 ? "w-2/3" : "w-full max-w-[600px]")} />
      ))}
    </Loading>
  );
}

/** Arched course tiles. */
export function CourseGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <Loading label="Loading classes…" className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-x-7 gap-y-14">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex flex-col pt-11">
          <div className={cn("flex flex-col gap-3 rounded-[28px] px-[26px] pb-[26px]", index % 2 ? "bg-blush" : "bg-flamingo")}>
            <Bone className="mx-2.5 -mt-11 aspect-[5/4] rounded-[999px_999px_22px_22px]" />
            <Bone className="h-3 w-20 rounded-full" />
            <Bone className="h-8 w-3/4" />
            <Bone className="h-4 w-24 rounded-full" />
          </div>
        </div>
      ))}
    </Loading>
  );
}

/** Photo grid (gallery). */
export function PhotoGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <Loading
      label="Loading photos…"
      className="grid auto-rows-[220px] grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))] gap-4 [grid-auto-flow:dense]"
    >
      {Array.from({ length: count }, (_, index) => (
        <Bone key={index} className={cn("rounded-[20px]", index % 3 === 0 && "row-span-2")} />
      ))}
    </Loading>
  );
}

/** Journal cards. */
export function CardGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <Loading label="Loading articles…" className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-x-7 gap-y-12">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex flex-col gap-3.5">
          <Bone className="aspect-[3/2] rounded-[20px]" />
          <Bone className="h-3 w-24 rounded-full" />
          <Bone className="h-8 w-5/6" />
          <Bone className="h-4 w-full rounded-full" />
        </div>
      ))}
    </Loading>
  );
}

/** Two-column hero: text and a photo. */
export function SplitSkeleton() {
  return (
    <Loading label="Loading…" className="wrap flex flex-wrap items-center gap-12 py-20">
      <div className="flex flex-[1_1_420px] flex-col gap-5">
        <Bone className="h-4 w-48 rounded-full" />
        <Bone className="h-28 w-full max-w-[520px]" />
        <Bone className="h-4 w-full max-w-[520px] rounded-full" />
        <Bone className="h-4 w-4/5 max-w-[420px] rounded-full" />
        <div className="flex gap-3">
          <Bone className="h-[50px] w-44 rounded-full" />
          <Bone className="h-[50px] w-44 rounded-full" />
        </div>
      </div>
      <Bone className="aspect-[4/5] w-full max-w-[420px] flex-[1_1_320px] rounded-[999px_999px_32px_32px]" />
    </Loading>
  );
}
