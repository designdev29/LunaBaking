import { z } from "zod";

import {
  FAQ_GROUP_KEYS,
  MAX_FAQ_ANSWER_LENGTH,
  MAX_FAQ_QUESTIONS_PER_GROUP,
  MAX_FAQ_QUESTION_LENGTH,
} from "@/lib/faq";

const faqQuestionSchema = z.object({
  question: z.string().trim().min(1, "Write the question").max(MAX_FAQ_QUESTION_LENGTH),
  // May be empty in a draft; publishing requires every answer.
  answer: z.string().trim().max(MAX_FAQ_ANSWER_LENGTH).default(""),
});

/** The four groups, each once and in page order. */
export const faqPageContentSchema = z.object({
  groups: z
    .array(
      z.object({
        key: z.enum(FAQ_GROUP_KEYS),
        questions: z
          .array(faqQuestionSchema)
          .max(MAX_FAQ_QUESTIONS_PER_GROUP, `At most ${MAX_FAQ_QUESTIONS_PER_GROUP} questions per group`),
      })
    )
    .refine(
      (groups) =>
        groups.length === FAQ_GROUP_KEYS.length &&
        groups.every((group, index) => group.key === FAQ_GROUP_KEYS[index]),
      `Send the groups ${FAQ_GROUP_KEYS.join(", ")} in this order`
    ),
});

export type FaqPageContentInput = z.infer<typeof faqPageContentSchema>;
