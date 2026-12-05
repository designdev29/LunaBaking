import { Schema, type Model } from "mongoose";

import {
  FAQ_GROUP_KEYS,
  MAX_FAQ_ANSWER_LENGTH,
  MAX_FAQ_QUESTION_LENGTH,
  type FaqGroupKey,
} from "@/lib/faq";
import { defineModel } from "../lib/define-model";

/**
 * General FAQs shown on /faq: one document with the four groups, each an
 * ordered list of questions (array order is the display order).
 * Course-specific questions are not stored here.
 */
export interface IFaqPage {
  singletonKey: "primary";
  status: "draft" | "published";
  groups: { key: FaqGroupKey; questions: { question: string; answer: string }[] }[];
  publishedContent?: {
    groups: { key: FaqGroupKey; questions: { question: string; answer: string }[] }[];
    publishedAt: Date;
  } | null;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const questionSchema = new Schema(
  {
    question: { type: String, required: true, trim: true, maxlength: MAX_FAQ_QUESTION_LENGTH },
    answer: { type: String, default: "", trim: true, maxlength: MAX_FAQ_ANSWER_LENGTH },
  },
  { _id: false }
);

const groupSchema = new Schema(
  {
    key: { type: String, enum: FAQ_GROUP_KEYS, required: true },
    questions: { type: [questionSchema], default: [] },
  },
  { _id: false }
);

const faqPageSchema = new Schema<IFaqPage>(
  {
    singletonKey: {
      type: String,
      enum: ["primary"],
      default: "primary",
      unique: true,
      required: true,
      immutable: true,
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      required: true,
    },
    groups: { type: [groupSchema], default: [] },
    publishedContent: { type: Schema.Types.Mixed, default: null },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false }
);

const FaqPage: Model<IFaqPage> =
  defineModel<IFaqPage>("FaqPage", faqPageSchema);

export default FaqPage;
