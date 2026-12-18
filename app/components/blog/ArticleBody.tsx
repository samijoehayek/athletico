// app/components/blog/ArticleBody.tsx
//
// Renders an article's blocks. Text keeps to a reading width (about 68
// characters a line); photos, galleries, scores, figures and videos run the
// full width of the article. Vertical margins collapse between neighbours, so
// each block only says how much room it wants around itself.

import Image from "next/image";
import type { Block } from "@/lib/blog/types";
import Gallery from "./Gallery";
import InlineText from "./InlineText";
import ScoreBox from "./ScoreBox";
import StatsBox from "./StatsBox";
import VideoEmbed from "./VideoEmbed";

const TEXT = "max-w-2xl my-5 first:mt-0";
const WIDE = "my-10 md:my-14 first:mt-0";

export default function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="text-base md:text-lg">
      {blocks.map((block, i) => (
        <ArticleBlock key={i} block={block} />
      ))}
    </div>
  );
}

function ArticleBlock({ block }: { block: Block }) {
  switch (block.type) {
    case "paragraph":
      return (
        <p className={`${TEXT} text-[#0B3E80]/80 leading-relaxed`}>
          <InlineText text={block.text} />
        </p>
      );

    case "heading":
      return (
        <h2
          className="max-w-2xl mt-12 md:mt-16 mb-4 first:mt-0 text-[#0B3E80] font-extrabold uppercase text-2xl md:text-3xl leading-[0.95] hyphens-auto break-words"
        >
          {block.text}
        </h2>
      );

    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List
          className={`${TEXT} space-y-2 text-[#0B3E80]/80 leading-relaxed ${
            block.ordered ? "list-decimal pl-6 marker:text-[#0B3E80] marker:font-bold" : ""
          }`}
        >
          {block.items.map((item, j) => (
            <li
              key={j}
              className={
                block.ordered
                  ? "pl-1"
                  : "relative pl-6 before:absolute before:left-0 before:top-[calc(0.8125em-3px)] before:size-1.5 before:bg-[#2B87C8]"
              }
            >
              <InlineText text={item} />
            </li>
          ))}
        </List>
      );
    }

    case "image":
      return (
        <figure className={WIDE}>
          <Image
            src={block.photo.src}
            alt={block.photo.alt}
            sizes="(max-width: 1088px) 100vw, 1024px"
            placeholder="blur"
            // Landscape photos fill the width; portrait ones stop at most of the
            // screen's height, centred, so one photo never takes several screens.
            className="mx-auto w-auto max-w-full h-auto max-h-[85vh] bg-[#e3e9f2]"
          />
          {block.caption && (
            <figcaption className="font-[family-name:var(--font-outfit)] mt-3 text-sm leading-snug text-[#0B3E80]/55">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );

    case "gallery":
      return (
        <div className={WIDE}>
          <Gallery photos={block.photos} caption={block.caption} />
        </div>
      );

    case "quote":
      return (
        <figure className="max-w-2xl my-10 md:my-14 first:mt-0 border-l-4 md:border-l-[6px] border-[#2B87C8] pl-5 md:pl-8">
          <blockquote className="text-[#0B3E80] font-bold uppercase text-2xl md:text-3xl lg:text-4xl leading-[1.05] hyphens-auto break-words">
            <InlineText text={block.text} />
          </blockquote>
          {block.by && (
            <figcaption className="font-[family-name:var(--font-outfit)] mt-4 md:mt-5 text-[#0B3E80]/60 text-[11px] md:text-xs font-bold uppercase tracking-[0.18em]">
              {block.by}
            </figcaption>
          )}
        </figure>
      );

    case "score":
      return (
        <div className={WIDE}>
          <ScoreBox home={block.home} away={block.away} label={block.label} />
        </div>
      );

    case "stats":
      return (
        <div className={WIDE}>
          <StatsBox items={block.items} />
        </div>
      );

    case "video":
      return (
        <div className={WIDE}>
          <VideoEmbed provider={block.provider} id={block.id} title={block.title} />
        </div>
      );

    case "faq":
      return (
        <section className="max-w-2xl mt-12 md:mt-16 first:mt-0">
          <h2 className="mb-6 text-[#0B3E80] font-extrabold uppercase text-2xl md:text-3xl leading-[0.95] hyphens-auto break-words">
            Frequently asked questions
          </h2>
          <dl className="divide-y divide-[#0B3E80]/15 border-y border-[#0B3E80]/15">
            {block.items.map((item, j) => (
              <div key={j} className="py-5">
                <dt className="font-semibold text-[#0B3E80] leading-snug">{item.question}</dt>
                <dd className="font-[family-name:var(--font-outfit)] mt-2 text-[#0B3E80]/80 leading-relaxed">
                  <InlineText text={item.answer} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      );

    default: {
      // A block type added to lib/blog/types.ts without a case here fails the build.
      const unhandled: never = block;
      return unhandled;
    }
  }
}
