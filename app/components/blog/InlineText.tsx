// app/components/blog/InlineText.tsx
//
// Article text with its two inline marks: **bold** and [links](…). Pages on
// this site open with <Link>; other sites open in a new tab.

import Link from "next/link";
import { parseInline } from "@/lib/blog/inline";

const LINK =
  "underline underline-offset-4 decoration-1 text-[#0B3E80] hover:text-[#2B87C8] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B87C8]";

export default function InlineText({ text }: { text: string }) {
  return parseInline(text).map((part, i) => {
    if (part.kind === "text") return part.text;
    if (part.kind === "bold") {
      return (
        <strong key={i} className="font-semibold text-[#0B3E80]">
          {part.text}
        </strong>
      );
    }
    if (part.href.startsWith("/")) {
      return (
        <Link key={i} href={part.href} className={LINK}>
          {part.text}
        </Link>
      );
    }
    if (part.href.startsWith("http")) {
      return (
        <a key={i} href={part.href} target="_blank" rel="noopener noreferrer" className={LINK}>
          {part.text}
        </a>
      );
    }
    return (
      <a key={i} href={part.href} className={LINK}>
        {part.text}
      </a>
    );
  });
}
