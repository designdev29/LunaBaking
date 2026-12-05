import type { SiteContact } from "@/lib/public/types";

/**
 * The four general FAQ groups, in page order. Each group's key is also the
 * anchor on /faq (course pages link to /faq#classes). Course-specific
 * questions are not part of these groups.
 */
export const FAQ_GROUPS = [
  { key: "classes", title: "Baking Classes" },
  { key: "enrolment", title: "Course Enrolment" },
  { key: "cakes", title: "Cake Orders" },
  { key: "visits", title: "Contact and Visits" },
] as const;

/** Admin FAQ page description (header and its loading state). */
export const FAQ_DESCRIPTION =
  "Shows on the FAQ page, in four groups. Questions for a single course are edited inside that course.";

export type FaqGroupKey = (typeof FAQ_GROUPS)[number]["key"];
export const FAQ_GROUP_KEYS = FAQ_GROUPS.map((group) => group.key) as [FaqGroupKey, ...FaqGroupKey[]];

export type FaqItem = { question: string; answer: string };
export type FaqGroupContent = { key: FaqGroupKey; questions: FaqItem[] };

export const faqGroupTitle = (key: FaqGroupKey): string =>
  FAQ_GROUPS.find((group) => group.key === key)?.title ?? key;

export const MAX_FAQ_QUESTIONS_PER_GROUP = 30;
export const MAX_FAQ_QUESTION_LENGTH = 200;
export const MAX_FAQ_ANSWER_LENGTH = 2000;

/**
 * The questions and answers the FAQ page showed before FAQs could be edited
 * (from Faq.dc.html). The public page uses them until FAQs are published,
 * and the admin editor starts from them while nothing is saved, so the
 * website does not change until the admin publishes.
 */
export function defaultFaqGroups(contact: SiteContact): FaqGroupContent[] {
  return [
    {
      key: "classes",
      questions: [
        { question: "Are the baking classes conducted online or offline?", answer: "All our current baking classes are conducted offline, in person at Luna Baking Academy." },
        { question: "Can beginners join the classes?", answer: "Yes. Our teaching approach is designed to help beginners understand the basics and develop their baking skills. Some specialised classes may have specific requirements, so please enquire before enrolling." },
        { question: "What types of baking classes are available?", answer: "We offer classes covering baking fundamentals, cakes, frosting, fondant, brownies, cookies, bread, pizza, chocolates, tea-time cakes and festive baking." },
        { question: "Will I receive a certificate?", answer: "Certificate availability and completion requirements depend on the course. Please confirm the details before enrolling." },
      ],
    },
    {
      key: "enrolment",
      questions: [
        { question: "How can I enrol in a baking class?", answer: "You can contact us by phone or WhatsApp to discuss the course, availability, fees and enrolment process." },
        { question: "How do I know which class is suitable for me?", answer: "Contact us and tell us what you would like to learn. We can help you explore the available classes." },
        { question: "Are course fees and schedules fixed?", answer: "Please contact the academy for the latest course fees, availability and schedule information." },
      ],
    },
    {
      key: "cakes",
      questions: [
        { question: "Can I order cakes from Luna Baking Academy?", answer: "You can contact us through WhatsApp to enquire about available cakes and place an order." },
        { question: "Do you provide cake delivery?", answer: "We currently arrange customer pickup from the academy. Home delivery is not offered." },
        { question: "How do I place a cake order?", answer: "Browse our cake collection and send us a WhatsApp message with the cake you are interested in. We will discuss availability and order details with you." },
        { question: "How can I check cake prices and availability?", answer: "Contact us directly through WhatsApp to confirm the current prices and availability of a cake." },
      ],
    },
    {
      key: "visits",
      questions: [
        { question: "Where is Luna Baking Academy located?", answer: `Luna Baking Academy is located at ${contact.addressLines.join(" ").replace(/\s+/g, " ").replace(/,\s*$/, "")}` },
        { question: "How can I contact the academy?", answer: `Call or WhatsApp us at ${contact.phoneDisplay}.` },
        { question: "Where can I find directions to the academy?", answer: "You can use the Google Maps link on our Contact page to locate Luna Baking Academy." },
      ],
    },
  ];
}

const text = (value: unknown): string => (typeof value === "string" ? value : "");

/**
 * Reads stored groups (draft or published snapshot) into the four groups in
 * page order. Only string values are used, so a malformed value can never
 * reach an input as "[object Object]"; missing groups come back empty.
 */
export function faqGroupsFrom(value: unknown): FaqGroupContent[] {
  const stored = Array.isArray(value) ? value : [];
  return FAQ_GROUP_KEYS.map((key) => {
    const group = stored.find(
      (item): item is { questions?: unknown } =>
        !!item && typeof item === "object" && (item as { key?: unknown }).key === key
    );
    const questions = Array.isArray(group?.questions) ? group.questions : [];
    return {
      key,
      questions: questions
        .map((item: unknown) => {
          const record = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
          return { question: text(record.question), answer: text(record.answer) };
        })
        .filter((item) => item.question.trim()),
    };
  });
}
