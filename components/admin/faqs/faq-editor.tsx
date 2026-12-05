"use client";

import { cn } from "@/lib/utils";

import type { FaqRecord } from "@/lib/admin/types";
import {
  FAQ_DESCRIPTION,
  faqGroupTitle,
  MAX_FAQ_ANSWER_LENGTH,
  MAX_FAQ_QUESTIONS_PER_GROUP,
  MAX_FAQ_QUESTION_LENGTH,
  type FaqGroupKey,
} from "@/lib/faq";
import { AdminIcon } from "../admin-icon";
import { Card, ErrorBanner, NoteBox, PageHeader } from "../ui/primitives";
import { SaveBar } from "../ui/save-bar";
import { btn, inputClass, textareaClass } from "../ui/styles";
import { useSingletonEditor } from "../ui/use-singleton-editor";

/** One question in the editor; `uid` only keeps React rows stable while reordering. */
type Row = { uid: string; question: string; answer: string };
type Values = { groups: { key: FaqGroupKey; questions: Row[] }[] };

// Loaded rows get ids from their position (same on server and browser);
// rows added in the browser get "new-…" ids.
let added = 0;
const newUid = () => `new-${++added}`;

function toValues(record: FaqRecord): Values {
  return {
    groups: record.groups.map((group) => ({
      key: group.key,
      questions: group.questions.map((item, q) => ({ uid: `${group.key}-${q}`, question: item.question, answer: item.answer })),
    })),
  };
}

function toPayload(values: Values) {
  return {
    groups: values.groups.map((group) => ({
      key: group.key,
      questions: group.questions.map((item) => ({ question: item.question.trim(), answer: item.answer.trim() })),
    })),
  };
}

/** Same rules as faqPageContentSchema; keys match its error paths. */
function validate(values: Values): Record<string, string> {
  const problems: Record<string, string> = {};
  values.groups.forEach((group, g) =>
    group.questions.forEach((item, q) => {
      if (!item.question.trim())
        problems[`groups.${g}.questions.${q}.question`] =
          `${faqGroupTitle(group.key)}, question ${q + 1}: write the question or delete it.`;
    })
  );
  return problems;
}

const focusSoon = (selector: string) =>
  requestAnimationFrame(() => document.querySelector<HTMLElement>(selector)?.focus());

/** General FAQ editor (FAQ admin reference): four groups, ordered questions. */
export function FaqEditor({ faqs }: { faqs: FaqRecord }) {
  const editor = useSingletonEditor<Values>({
    initial: toValues(faqs),
    publication: faqs,
    toPayload,
    endpoint: "/api/admin/faqs",
    noun: "FAQs",
    validate,
    unsaved: !faqs.isSaved,
  });
  const { values, setValues, fieldErrors } = editor;

  function editGroup(g: number, change: (rows: Row[]) => Row[]) {
    setValues((current) => ({
      groups: current.groups.map((group, index) => (index === g ? { ...group, questions: change(group.questions) } : group)),
    }));
  }

  function addQuestion(g: number) {
    const row = { uid: newUid(), question: "", answer: "" };
    editGroup(g, (rows) => [...rows, row]);
    focusSoon(`[data-question="${row.uid}"]`);
  }

  function move(g: number, from: number, direction: -1 | 1) {
    const to = from + direction;
    const row = values.groups[g].questions[from];
    editGroup(g, (rows) => {
      if (to < 0 || to >= rows.length) return rows;
      const next = [...rows];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
    // Keep focus on the arrow that was pressed, or the other one at the ends.
    const last = values.groups[g].questions.length - 1;
    const keep = (direction === -1 && to === 0) || (direction === 1 && to === last) ? -direction : direction;
    focusSoon(`[data-move="${row.uid}:${keep}"]`);
  }

  function remove(g: number, index: number) {
    const rows = values.groups[g].questions;
    const neighbour = rows[index + 1] ?? rows[index - 1];
    editGroup(g, (current) => current.filter((_, i) => i !== index));
    focusSoon(neighbour ? `[data-question="${neighbour.uid}"]` : `[data-add="${values.groups[g].key}"]`);
  }

  return (
    <>
      <PageHeader title="FAQs" description={FAQ_DESCRIPTION} />

      {!faqs.isSaved ? (
        <NoteBox>
          These are the questions and answers the FAQ page shows today. Nothing is stored yet: save a draft to keep
          them here, then publish when you&apos;re ready. The website doesn&apos;t change until you publish.
        </NoteBox>
      ) : null}

      {editor.error ? <ErrorBanner message={editor.error.message} details={editor.error.details} /> : null}

      <div className="flex flex-col gap-5">
        {values.groups.map((group, g) => {
          const title = faqGroupTitle(group.key);
          const count = group.questions.length;
          const headingId = `faq-group-${group.key}`;
          return (
            <Card key={group.key} className="overflow-hidden">
              <section aria-labelledby={headingId}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1E8E0] px-5 py-3.5">
                  <div className="flex items-baseline gap-2.5">
                    <h2 id={headingId} className="m-0 text-[15px] font-bold">
                      {title}
                    </h2>
                    <span className="text-[12px] text-[#7A5A5E]" aria-live="polite">
                      {count} {count === 1 ? "question" : "questions"}
                    </span>
                  </div>
                  <button
                    type="button"
                    data-add={group.key}
                    className={cn(btn.secondary, btn.small)}
                    disabled={count >= MAX_FAQ_QUESTIONS_PER_GROUP}
                    onClick={() => addQuestion(g)}
                  >
                    <AdminIcon name="plus" size={14} color="#2A1215" />
                    Add question
                    <span className="sr-only"> to {title}</span>
                  </button>
                </div>

                {count === 0 ? (
                  <p className="m-0 px-5 py-6 text-[13px] text-[#7A5A5E]">
                    No questions in this group. It is hidden on the FAQ page until you add one.
                  </p>
                ) : (
                  <ol className="m-0 list-none p-0">
                    {group.questions.map((row, q) => {
                      const base = `groups.${g}.questions.${q}`;
                      const questionError = fieldErrors[`${base}.question`];
                      const answerError = fieldErrors[`${base}.answer`];
                      const label = `${title}, question ${q + 1}`;
                      return (
                        <li key={row.uid} className="flex flex-col gap-2 border-t border-[#F1E8E0] px-5 py-4 first:border-t-0">
                          <div className="flex items-center gap-2">
                            <span className="flex flex-none gap-0.5">
                              <button
                                type="button"
                                data-move={`${row.uid}:-1`}
                                className={cn(btn.icon, "size-7")}
                                disabled={q === 0}
                                onClick={() => move(g, q, -1)}
                                aria-label={`Move up: ${label}`}
                              >
                                <AdminIcon name="up" size={15} />
                              </button>
                              <button
                                type="button"
                                data-move={`${row.uid}:1`}
                                className={cn(btn.icon, "size-7")}
                                disabled={q === count - 1}
                                onClick={() => move(g, q, 1)}
                                aria-label={`Move down: ${label}`}
                              >
                                <AdminIcon name="down" size={15} />
                              </button>
                            </span>
                            <input
                              type="text"
                              data-question={row.uid}
                              aria-label={label}
                              aria-invalid={questionError ? true : undefined}
                              placeholder="Question"
                              value={row.question}
                              maxLength={MAX_FAQ_QUESTION_LENGTH}
                              onChange={(event) =>
                                editGroup(g, (rows) =>
                                  rows.map((item) => (item.uid === row.uid ? { ...item, question: event.target.value } : item))
                                )
                              }
                              className={cn(inputClass, "h-9 flex-1 font-semibold")}
                            />
                            <button
                              type="button"
                              className={cn(btn.icon, "size-8")}
                              onClick={() => remove(g, q)}
                              aria-label={`Delete: ${label}`}
                            >
                              <AdminIcon name="trash" size={16} color="#B42318" />
                            </button>
                          </div>
                          <div className="flex flex-col gap-1 sm:pl-[64px] sm:pr-10">
                            <textarea
                              aria-label={`Answer to ${label}`}
                              aria-invalid={answerError ? true : undefined}
                              placeholder="Write the answer"
                              value={row.answer}
                              maxLength={MAX_FAQ_ANSWER_LENGTH}
                              onChange={(event) =>
                                editGroup(g, (rows) =>
                                  rows.map((item) => (item.uid === row.uid ? { ...item, answer: event.target.value } : item))
                                )
                              }
                              className={cn(textareaClass, "min-h-[64px] field-sizing-content")}
                            />
                            {questionError || answerError ? (
                              <p className="m-0 text-[12px] text-[#B42318]">{questionError ?? answerError}</p>
                            ) : !row.answer.trim() ? (
                              <p className="m-0 text-[12px] text-[#8A5A05]">Needs an answer before it can be published.</p>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </section>
            </Card>
          );
        })}
      </div>

      <SaveBar {...editor.saveBar} />
    </>
  );
}
