"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { adminApi, deleteImagesQuietly } from "@/lib/admin/api-client";
import type { Publication } from "@/lib/admin/types";
import { useAsyncAction, useEditorState } from "./editor-state";
import { useAdminToast } from "./toast";

type Options<T> = {
  /** null when creating a new document. */
  id: string | null;
  initial: T;
  publication: Publication | null;
  /** Collection API, e.g. "/api/admin/courses". */
  endpoint: string;
  /** Admin list page, e.g. "/admin/courses". */
  listPath: string;
  /** "Course", "Post"… used in toasts. */
  noun: string;
  toPayload: (values: T) => unknown;
  /** Client-side checks; return field → message for anything missing. */
  validate?: (values: T) => Record<string, string>;
  /** Extra checks for publishing only (a draft can be saved without them). */
  validatePublish?: (values: T) => Record<string, string>;
  /** Cloudinary public IDs to clean up after the document is deleted. */
  imagesOf?: (values: T) => string[];
};

/**
 * Create / save draft / publish / delete for one document in a collection
 * (courses, articles), using the existing routes:
 * POST {endpoint}, PUT|DELETE {endpoint}/{id}, POST {endpoint}/{id}/publish.
 */
export function useDocumentEditor<T>({
  id,
  initial,
  publication,
  endpoint,
  listPath,
  noun,
  toPayload,
  validate,
  validatePublish,
  imagesOf,
}: Options<T>) {
  const router = useRouter();
  const toast = useAdminToast();
  const editor = useEditorState(initial);
  const action = useAsyncAction<"save" | "publish" | "delete">();
  const [status, setStatus] = useState({
    isLive: publication?.isLive ?? false,
    hasDraftChanges: publication?.hasDraftChanges ?? true,
  });

  function checkValues(forPublish = false): boolean {
    const problems = {
      ...(validate?.(editor.values) ?? {}),
      ...(forPublish ? validatePublish?.(editor.values) : {}),
    };
    if (Object.keys(problems).length === 0) return true;
    action.setError({
      message: forPublish
        ? "Some fields need attention before this can be published."
        : "Some fields need attention before this can be saved.",
      details: Object.values(problems),
      fields: problems,
    });
    return false;
  }

  /** Saves the draft and returns the document id (new or existing). */
  async function saveDraft(): Promise<string> {
    const snapshot = editor.values;
    const body = toPayload(snapshot);
    let savedId = id;
    if (savedId) {
      await adminApi.put(`${endpoint}/${savedId}`, body);
    } else {
      const created = await adminApi.post<{ _id: string }>(endpoint, body);
      savedId = String(created._id);
    }
    editor.markSaved(snapshot);
    setStatus((current) => ({ ...current, hasDraftChanges: true }));
    return savedId;
  }

  function goToSaved(savedId: string) {
    if (!id) router.replace(`${listPath}/${savedId}`);
  }

  const onSaveDraft = () => {
    if (!checkValues()) return;
    void action.run("save", async () => {
      const savedId = await saveDraft();
      toast(`${noun} saved as a draft. Publish it to show it on the website.`);
      goToSaved(savedId);
    });
  };

  const onPublish = () => {
    if (!checkValues(true)) return;
    void action.run("publish", async () => {
      const savedId = editor.dirty || !id ? await saveDraft() : id;
      await adminApi.post(`${endpoint}/${savedId}/publish`);
      setStatus({ isLive: true, hasDraftChanges: false });
      toast(`${noun} published. The website is updated.`);
      goToSaved(savedId);
    });
  };

  const onDiscard = () => {
    editor.reset();
    action.clearError();
  };

  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const onDelete = () => {
    if (!id) return;
    void action.run("delete", async () => {
      await adminApi.delete(`${endpoint}/${id}`);
      await deleteImagesQuietly(imagesOf?.(editor.values) ?? []);
      editor.markSaved(editor.values); // nothing left to warn about
      toast(`${noun} removed.`);
      router.replace(listPath);
    });
  };

  return {
    ...editor,
    status,
    /** For actions outside save/publish, e.g. unpublishing a cake. */
    setStatus,
    error: action.error,
    fieldErrors: action.error?.fields ?? {},
    pending: action.pending,
    remove: {
      confirming: confirmingDelete,
      ask: () => setConfirmingDelete(true),
      cancel: () => setConfirmingDelete(false),
      confirm: onDelete,
      pending: action.pending === "delete",
    },
    saveBar: {
      dirty: editor.dirty || !id,
      isLive: status.isLive,
      hasDraftChanges: status.hasDraftChanges,
      pending: action.pending === "delete" ? null : action.pending,
      onDiscard,
      onSaveDraft,
      onPublish,
    },
  };
}
