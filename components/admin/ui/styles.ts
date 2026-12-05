/**
 * Class strings ported from the <style> block of design-reference/Admin.dc.html.
 * Names in comments refer to the reference classes.
 */

/** .btn — base button (primary rubi fill). */
const btnBase =
  "inline-flex h-[38px] cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 text-[14px] font-medium whitespace-nowrap no-underline transition-colors disabled:cursor-not-allowed disabled:opacity-55";

export const btn = {
  /** .btn */
  primary: `${btnBase} border-[#7E0F0D] bg-[#7E0F0D] text-white hover:bg-[#5E0B0A] hover:text-white disabled:hover:bg-[#7E0F0D]`,
  /** .btn.b2 */
  secondary: `${btnBase} border-[#E2D3C7] bg-white text-[#2A1215] hover:bg-[#FBF5EF] hover:text-[#2A1215] disabled:hover:bg-white`,
  /** .btn.bd */
  danger: `${btnBase} border-[#F3C7C2] bg-white text-[#B42318] hover:bg-[#FEF3F2] hover:text-[#B42318]`,
  /** Confirm dialog "Remove" */
  dangerSolid: `${btnBase} border-[#B42318] bg-[#B42318] text-white hover:bg-[#912018] hover:text-white`,
  /** .btn.ib — 32px transparent icon button */
  icon: "inline-flex size-8 flex-none cursor-pointer items-center justify-center rounded-lg border border-transparent bg-transparent p-0 text-[#7A5A5E] transition-colors hover:bg-[#F7EEE6] hover:text-[#2A1215] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent",
  /** Small secondary button (e.g. "Upload photo", "View on homepage") */
  small: "h-8 px-3 text-[13px]",
} as const;

/** .in — 40px input / select */
export const inputClass =
  "box-border h-10 w-full min-w-0 rounded-lg border border-[#E2D3C7] bg-white px-3 text-[14px] text-[#2A1215] placeholder:text-[#A08286] aria-[invalid=true]:border-[#B42318] disabled:bg-[#FBF7F2]";

/** .ta — textarea, min 92px, vertical resize */
export const textareaClass =
  "box-border block min-h-[92px] w-full min-w-0 resize-y rounded-lg border border-[#E2D3C7] bg-white px-3 py-2.5 text-[14px] leading-[1.55] text-[#2A1215] placeholder:text-[#A08286] aria-[invalid=true]:border-[#B42318]";

/** .card */
export const cardClass = "rounded-[14px] border border-[#ECE2D9] bg-white";

/** .chip — 22px tag */
export const chipClass =
  "inline-flex h-[22px] items-center rounded-md px-[9px] text-[12px] font-medium whitespace-nowrap";

/** .drop — dashed blush upload area */
export const dropClass =
  "relative flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-dashed border-[#E0B9BF] bg-[#FFF8F8] p-[22px] text-center transition-colors hover:bg-[#FFF1F2] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#7E0F0D]";

/** .th — biscuit image placeholder */
export const thumbClass =
  "flex flex-none items-center justify-center overflow-hidden rounded-lg bg-[#F6E2D3] text-[10px] text-[#A0767A]";

/** .help */
export const helpClass = "m-0 text-[12px] leading-[1.45] text-[#7A5A5E]";

/** .lb */
export const labelClass = "text-[13px] font-semibold text-[#3D0D11]";

/** Table header row (.tr on #FBF7F2) */
export const tableHeadClass =
  "flex items-center gap-4 bg-[#FBF7F2] px-6 py-2.5 text-[12px] font-semibold tracking-[0.04em] text-[#7A5A5E] uppercase";

/** .tr */
export const tableRowClass =
  "flex items-center gap-4 border-t border-[#F1E8E0] px-6 py-3";
