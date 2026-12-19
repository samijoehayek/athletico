// lib/blog/inline.ts
//
// The two inline marks article text accepts: **bold** and [a link](url).
// Anything else is plain text, so a stray asterisk or bracket prints as is.

export type Inline =
  | { kind: "text"; text: string }
  | { kind: "bold"; text: string }
  | { kind: "link"; text: string; href: string };

const MARK = /\*\*(.+?)\*\*|\[([^\]]+)\]\(((?:https?:\/\/|\/|mailto:|tel:)[^)\s]+)\)/g;

/** The text without its marks: for search data, where marks would show as is. */
export function plainText(source: string): string {
  return parseInline(source)
    .map((part) => part.text)
    .join("");
}

export function parseInline(source: string): Inline[] {
  const parts: Inline[] = [];
  let last = 0;
  for (const match of source.matchAll(MARK)) {
    const at = match.index;
    if (at > last) parts.push({ kind: "text", text: source.slice(last, at) });
    if (match[1] !== undefined) parts.push({ kind: "bold", text: match[1] });
    else parts.push({ kind: "link", text: match[2], href: match[3] });
    last = at + match[0].length;
  }
  if (last < source.length) parts.push({ kind: "text", text: source.slice(last) });
  return parts;
}
