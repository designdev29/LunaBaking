/*
 * A small Markdown parser for journal articles. The admin article editor
 * writes Markdown (bold, italic, ## headings, lists, links and images).
 * Parsing into a tree that is rendered as React elements means raw HTML in
 * an article is shown as text, never injected into the page.
 *
 * Supported: # to ###### headings, paragraphs, - / * / + lists, 1. lists,
 * > blockquotes, --- rules, pipe tables, standalone images, and inline
 * **bold**, *italic* / _italic_, `code`, [links](url) and ![images](url).
 */

export type Inline =
  | { type: "text"; text: string }
  | { type: "strong"; children: Inline[] }
  | { type: "em"; children: Inline[] }
  | { type: "code"; text: string }
  | { type: "link"; href: string; children: Inline[] }
  | { type: "image"; src: string; alt: string }
  | { type: "break" };

export type Block =
  | { type: "heading"; level: 2 | 3 | 4; children: Inline[] }
  | { type: "paragraph"; children: Inline[] }
  | { type: "list"; ordered: boolean; start: number; items: Inline[][] }
  | { type: "quote"; children: Inline[] }
  | { type: "rule" }
  | { type: "image"; src: string; alt: string; caption: string }
  | { type: "table"; head: Inline[][]; rows: Inline[][][] };

/* ------------------------------------------------------------------ */
/* URLs                                                                */
/* ------------------------------------------------------------------ */

/** Only http(s), mailto, tel, and site-relative links are rendered. */
export function safeHref(href: string): string | null {
  const value = href.trim();
  if (/^(https?:|mailto:|tel:)/i.test(value)) return value;
  if (/^(\/(?!\/)|#)/.test(value)) return value;
  return null;
}

export function safeImageSrc(src: string): string | null {
  const value = src.trim();
  return /^https:\/\//i.test(value) || /^\/(?!\/)/.test(value) ? value : null;
}

/* ------------------------------------------------------------------ */
/* Inline                                                              */
/* ------------------------------------------------------------------ */

const INLINE =
  /!\[([^\]]*)\]\(\s*([^)\s]+)(?:\s+"([^"]*)")?\s*\)|\[([^\]]+)\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)|\*\*(.+?)\*\*|__(.+?)__|\*([^*\s](?:[^*]*[^*\s])?)\*|(?<![\w])_([^_\s](?:[^_]*[^_\s])?)_(?![\w])|`([^`]+)`|( {2,}|\\)\n/g;

export function parseInline(source: string): Inline[] {
  const nodes: Inline[] = [];
  let last = 0;

  const pushText = (text: string) => {
    if (!text) return;
    const flat = text.replace(/\s*\n\s*/g, " ");
    const previous = nodes[nodes.length - 1];
    if (previous?.type === "text") previous.text += flat;
    else nodes.push({ type: "text", text: flat });
  };

  for (const match of source.matchAll(INLINE)) {
    const index = match.index ?? 0;
    pushText(source.slice(last, index));
    last = index + match[0].length;

    const [, imgAlt, imgSrc, , linkText, linkHref, strong1, strong2, em1, em2, code, lineBreak] = match;

    if (imgSrc !== undefined) {
      const src = safeImageSrc(imgSrc);
      if (src) nodes.push({ type: "image", src, alt: imgAlt ?? "" });
      else pushText(imgAlt ?? "");
    } else if (linkText !== undefined && linkHref !== undefined) {
      const href = safeHref(linkHref);
      const children = parseInline(linkText);
      if (href) nodes.push({ type: "link", href, children });
      else nodes.push(...children);
    } else if (strong1 !== undefined || strong2 !== undefined) {
      nodes.push({ type: "strong", children: parseInline(strong1 ?? strong2 ?? "") });
    } else if (em1 !== undefined || em2 !== undefined) {
      nodes.push({ type: "em", children: parseInline(em1 ?? em2 ?? "") });
    } else if (code !== undefined) {
      nodes.push({ type: "code", text: code });
    } else if (lineBreak !== undefined) {
      nodes.push({ type: "break" });
    }
  }

  pushText(source.slice(last));
  return nodes;
}

/* ------------------------------------------------------------------ */
/* Blocks                                                              */
/* ------------------------------------------------------------------ */

const HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const BULLET = /^\s*[-*+]\s+(.*)$/;
const ORDERED = /^\s*(\d{1,9})[.)]\s+(.*)$/;
const QUOTE = /^\s*>\s?(.*)$/;
const RULE = /^\s*([-*_])(\s*\1){2,}\s*$/;
const TABLE_ROW = /^\s*\|.*\|\s*$/;
const TABLE_DIVIDER = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;
const STANDALONE_IMAGE = /^!\[([^\]]*)\]\(\s*([^)\s]+)(?:\s+"([^"]*)")?\s*\)$/;

const cells = (row: string) =>
  row
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => parseInline(cell.trim()));

export function parseMarkdown(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;

  const isBlockStart = (line: string) =>
    HEADING.test(line) ||
    BULLET.test(line) ||
    ORDERED.test(line) ||
    QUOTE.test(line) ||
    RULE.test(line) ||
    TABLE_ROW.test(line);

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i += 1;
      continue;
    }

    const heading = HEADING.exec(line);
    if (heading) {
      const depth = heading[1].length;
      blocks.push({
        type: "heading",
        // The page title is the only h1, so # and ## both become h2.
        level: depth <= 2 ? 2 : depth === 3 ? 3 : 4,
        children: parseInline(heading[2]),
      });
      i += 1;
      continue;
    }

    if (RULE.test(line)) {
      blocks.push({ type: "rule" });
      i += 1;
      continue;
    }

    if (TABLE_ROW.test(line) && TABLE_DIVIDER.test(lines[i + 1] ?? "")) {
      const head = cells(line);
      const rows: Inline[][][] = [];
      i += 2;
      while (i < lines.length && TABLE_ROW.test(lines[i])) {
        rows.push(cells(lines[i]));
        i += 1;
      }
      blocks.push({ type: "table", head, rows });
      continue;
    }

    if (QUOTE.test(line)) {
      const quoted: string[] = [];
      while (i < lines.length && QUOTE.test(lines[i])) {
        quoted.push(QUOTE.exec(lines[i])?.[1] ?? "");
        i += 1;
      }
      blocks.push({ type: "quote", children: parseInline(quoted.join("\n").trim()) });
      continue;
    }

    const bullet = BULLET.test(line);
    const ordered = ORDERED.exec(line);
    if (bullet || ordered) {
      const pattern = bullet ? BULLET : ORDERED;
      const items: string[] = [];
      while (i < lines.length && lines[i].trim()) {
        const item = pattern.exec(lines[i]);
        if (item) {
          items.push(bullet ? item[1] : item[2]);
        } else if (!isBlockStart(lines[i]) && items.length > 0) {
          items[items.length - 1] += `\n${lines[i].trim()}`; // continuation line
        } else {
          break;
        }
        i += 1;
      }
      blocks.push({
        type: "list",
        ordered: !bullet,
        start: ordered ? Number(ordered[1]) : 1,
        items: items.map((item) => parseInline(item)),
      });
      continue;
    }

    // Paragraph: consecutive lines until a blank line or another block.
    const text: string[] = [line];
    i += 1;
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) {
      text.push(lines[i]);
      i += 1;
    }
    const joined = text.join("\n").trim();

    const image = STANDALONE_IMAGE.exec(joined);
    const src = image ? safeImageSrc(image[2]) : null;
    if (image && src) {
      blocks.push({ type: "image", src, alt: image[1], caption: image[3] ?? "" });
    } else {
      blocks.push({ type: "paragraph", children: parseInline(joined) });
    }
  }

  return blocks;
}
