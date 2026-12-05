"use client";

import { useState } from "react";

import { adminApi } from "@/lib/admin/api-client";
import type { Publication } from "@/lib/admin/types";
import { useAsyncAction, useEditorState } from "./editor-state";
import { useAdminToast } from "./toast";

type Options<T> = {
  initial: T;
  publication: Publication;
  /** Converts editor values into the body the PUT route validates. */
  toPayload: (values: T) => unknown;
  /** e.g. "/api/admin/contact" — PUT saves the draft, /publish publishes it. */
  endpoint: string;
  /** "Homepage", "About page"… used in toasts. */
  noun: string;
  /** Optional client-side checks; return field → message for anything to fix. */
  validate?: (values: T) => Record<string, string>;
  /** True when nothing is stored yet, so the starting values can be saved as they are. */
  unsaved?: boolean;
};

/**
 * Draft/publish flow for the singleton pages (Homepage, About, Contact &
 * footer): PUT {endpoint} saves a draft, POST {endpoint}/publish makes the
 * saved draft live.
 */
export function useSingletonEditor<T>({
  initial,
  publication,
  toPayload,
  endpoint,
  noun,
  validate,
  unsaved = false,
}: Options<T>) {
  const editor = useEditorState(initial);
  const action = useAsyncAction<"save" | "publish">();
  const toast = useAdminToast();
  const [status, setStatus] = useState({
    isLive: publication.isLive,
    hasDraftChanges: publication.hasDraftChanges,
  });
  const [stored, setStored] = useState(!unsaved);

  function checkValues(): boolean {
    const problems = validate?.(editor.values) ?? {};
    if (Object.keys(problems).length === 0) return true;
    action.setError({
      message: "Some fields need attention before this can be saved.",
      details: Object.values(problems),
      fields: problems,
    });
    return false;
  }

  async function saveDraft() {
    const snapshot = editor.values;
    await adminApi.put(endpoint, toPayload(snapshot));
    editor.markSaved(snapshot);
    setStored(true);
    setStatus((current) => ({ ...current, hasDraftChanges: true }));
  }

  const dirty = editor.dirty || !stored;

  const onSaveDraft = () =>
    checkValues() &&
    action.run("save", async () => {
      await saveDraft();
      toast("Draft saved. Publish when you're ready to update the website.");
    });

  const onPublish = () =>
    checkValues() &&
    action.run("publish", async () => {
      if (dirty) await saveDraft();
      await adminApi.post(`${endpoint}/publish`);
      setStatus({ isLive: true, hasDraftChanges: false });
      toast(`${noun} published. The website is updated.`);
    });

  const onDiscard = () => {
    editor.reset();
    action.clearError();
  };

  return {
    ...editor,
    dirty,
    error: action.error,
    fieldErrors: action.error?.fields ?? {},
    saveBar: {
      dirty,
      isLive: status.isLive,
      hasDraftChanges: status.hasDraftChanges,
      pending: action.pending,
      onDiscard,
      onSaveDraft,
      onPublish,
    },
  };
}
