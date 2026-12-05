"use client";

import {
  createContext,
  use,
  useCallback,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { AdminIcon } from "../admin-icon";

type ToastTone = "success" | "error";
type ToastState = { id: number; message: string; tone: ToastTone } | null;
type ShowToast = (message: string, tone?: ToastTone) => void;

const ToastContext = createContext<ShowToast | null>(null);

const AUTO_HIDE_MS = 4500;

/**
 * Admin.dc.html `toast`: dark pill, bottom centre, above the save bar.
 * Lives in AdminShell so a toast survives client navigation (e.g. after
 * creating a course and moving to its edit page).
 */
export function AdminToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback<ShowToast>((message, tone = "success") => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ id: Date.now(), message, tone });
    timer.current = setTimeout(() => setToast(null), AUTO_HIDE_MS);
  }, []);

  return (
    <ToastContext value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[84px] z-[70] flex justify-center px-4"
      >
        {toast ? (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-3 rounded-[10px] bg-[#2A1215] px-4 py-3 text-[14px] text-white shadow-[0_12px_30px_rgba(42,18,21,0.25)]"
          >
            <AdminIcon
              name={toast.tone === "success" ? "check" : "alert"}
              size={18}
              color={toast.tone === "success" ? "#7CD39A" : "#FDA29B"}
            />
            {toast.message}
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss"
              className="cursor-pointer border-0 bg-transparent py-0 pr-0 pl-2 text-[16px] text-white"
            >
              ×
            </button>
          </div>
        ) : null}
      </div>
    </ToastContext>
  );
}

export function useAdminToast(): ShowToast {
  const show = use(ToastContext);
  if (!show) {
    throw new Error("useAdminToast must be used inside AdminShell");
  }
  return show;
}
