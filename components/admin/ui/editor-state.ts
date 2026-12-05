"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { AdminApiError, errorMessage } from "@/lib/admin/api-client";

/**
 * Form state for one editor: current values, the last saved values and a
 * dirty flag. Initial values come from the server loader once; after a
 * save the editor calls `markSaved` instead of re-syncing from props.
 */
export function useEditorState<T>(initial: T) {
  const [saved, setSaved] = useState(initial);
  const [values, setValues] = useState(initial);

  const dirty = useMemo(
    () => JSON.stringify(values) !== JSON.stringify(saved),
    [values, saved]
  );

  const update = useCallback(
    <K extends keyof T>(key: K, value: T[K]) =>
      setValues((current) => ({ ...current, [key]: value })),
    []
  );

  const reset = useCallback(() => setValues(saved), [saved]);

  const markSaved = useCallback((next: T) => {
    setSaved(next);
    setValues(next);
  }, []);

  useUnsavedChangesWarning(dirty);

  return { values, setValues, update, dirty, reset, markSaved };
}

/** Asks the browser to confirm before closing/reloading with unsaved edits. */
export function useUnsavedChangesWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);
}

export type ActionError = {
  message: string;
  details: string[];
  fields: Record<string, string>;
};

/**
 * Runs one async action at a time (save, publish, delete…) and keeps the
 * pending label and the last error for the UI.
 */
export function useAsyncAction<Label extends string>() {
  const [pending, setPending] = useState<Label | null>(null);
  const [error, setError] = useState<ActionError | null>(null);

  const run = useCallback(
    async <R,>(label: Label, action: () => Promise<R>): Promise<R | undefined> => {
      setPending(label);
      setError(null);
      try {
        return await action();
      } catch (caught) {
        setError(toActionError(caught));
        return undefined;
      } finally {
        setPending(null);
      }
    },
    []
  );

  const clearError = useCallback(() => setError(null), []);

  return { pending, error, run, setError, clearError };
}

export function toActionError(caught: unknown): ActionError {
  if (caught instanceof AdminApiError) {
    return {
      message:
        caught.fieldErrors.length > 0
          ? "Some fields need attention before this can be saved."
          : caught.message,
      details: caught.fieldErrors.map(({ field, message }) =>
        field ? `${humanizeField(field)}: ${message}` : message
      ),
      fields: caught.fieldMap,
    };
  }
  return { message: errorMessage(caught), details: [], fields: {} };
}

/** "contact.googleMapsUrl" → "Google maps url" (for the error list). */
function humanizeField(path: string): string {
  const last = path.split(".").filter((part) => !/^\d+$/.test(part)).pop() ?? path;
  const words = last.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
