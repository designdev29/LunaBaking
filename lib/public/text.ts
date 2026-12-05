/** Splits admin text into paragraphs on blank lines. */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((part) => part.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);
}

/**
 * Splits a heading into plain and emphasised parts for the design's
 * "one italic word" rule. `*word*` marks the emphasis explicitly; without
 * it, the last word is emphasised (as in every heading of the references).
 */
export function emphasisParts(text: string): { text: string; em: boolean }[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  if (/\*[^*]+\*/.test(trimmed)) {
    return trimmed
      .split(/(\*[^*]+\*)/)
      .filter(Boolean)
      .map((part) =>
        part.startsWith("*") && part.endsWith("*") && part.length > 2
          ? { text: part.slice(1, -1), em: true }
          : { text: part, em: false }
      );
  }

  const index = trimmed.lastIndexOf(" ");
  if (index < 0) return [{ text: trimmed, em: false }];
  return [
    { text: trimmed.slice(0, index + 1), em: false },
    { text: trimmed.slice(index + 1), em: true },
  ];
}

/** Removes the `*emphasis*` markers, e.g. for <title> text. */
export function plainHeading(text: string): string {
  return text.replace(/\*([^*]+)\*/g, "$1").trim();
}

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export function formatDate(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : dateFormat.format(date);
}

/**
 * Date an article shows: the one chosen in the admin, otherwise the date it
 * was last published. ISO string or null.
 */
export function articleDate(article: { publishDate: string; publishedAt: string | null }): string | null {
  return article.publishDate || article.publishedAt;
}

/** Read time an article shows: the admin's value, otherwise estimated. */
export function articleMinutes(article: { readMinutes: number | null; content: string }): number {
  return article.readMinutes ?? readingMinutes(article.content);
}

/** Reading time at ~200 words a minute, ignoring Markdown syntax. */
export function readingMinutes(markdown: string): number {
  const words = markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`|-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

const feeFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatFee(fee: { amount: number } | null): string | null {
  return fee ? feeFormat.format(fee.amount) : null;
}

/** First letter of a name for initial avatars. */
export function initial(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "L";
}

/** Gallery categories are stored lowercase; show them in title case. */
export function titleCase(value: string): string {
  return value.replace(/(^|[\s&/-])([a-z])/g, (_, sep: string, letter: string) => sep + letter.toUpperCase());
}

/** Trims text to a meta description length without cutting a word. */
export function summary(text: string, max = 160): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).trim()}…`;
}
