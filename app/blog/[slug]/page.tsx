// app/blog/[slug]/page.tsx
// Pre-built at deploy time, one static page per article. Each page carries
// only its own article; the rest of the blog arrives as card summaries.

import type { Metadata } from "next";
import { getImageProps } from "next/image";
import { notFound } from "next/navigation";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import ArticleHeader from "../../components/blog/ArticleHeader";
import ArticleBody from "../../components/blog/ArticleBody";
import ShareButtons from "../../components/blog/ShareButtons";
import ArticleNav from "../../components/blog/ArticleNav";
import RelatedPosts from "../../components/blog/RelatedPosts";
import { categoryLabel } from "@/lib/blog/categories";
import { plainText } from "@/lib/blog/inline";
import { getAdjacent, getPost, getPosts, getRelated, readingMinutes, toSummary } from "@/lib/blog/posts";
import type { Photo } from "@/lib/blog/types";
import { SITE_URL } from "@/lib/site";

const CLUB = "Athletico Sports Club";
const SHARE_IMAGE_WIDTH = 1200;

export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

/**
 * The cover resized to 1200px for link previews: WhatsApp drops preview
 * images that are too heavy, and the original photo can be. getImageProps puts
 * its 2x size in `src`, so the 1200px URL is the 1x entry of `srcSet`.
 */
function shareImage(cover: Photo) {
  const { props } = getImageProps({ src: cover.src, alt: cover.alt, width: SHARE_IMAGE_WIDTH });
  const width = Math.min(SHARE_IMAGE_WIDTH, cover.src.width);
  return {
    url: props.srcSet!.split(" ")[0],
    width,
    height: Math.round((width * cover.src.height) / cover.src.width),
    alt: cover.alt,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Not found — Athletico Blog" };

  const image = shareImage(post.cover);

  return {
    title: `${post.title} — Athletico Blog`,
    description: post.summary,
    keywords: post.keywords,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: "article",
      url: `/blog/${slug}`,
      siteName: CLUB,
      title: post.title,
      description: post.summary,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      section: categoryLabel(post.category),
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.summary,
      images: [image],
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const path = `/blog/${slug}`;
  const { newer, older } = getAdjacent(slug);
  const related = getRelated(slug, 3).map(toSummary);

  // Structured data for Google and AI search: the article itself (so results
  // can show the photo and date) and, when it has one, its FAQ.
  const club = { "@type": "Organization", name: CLUB, url: SITE_URL };
  const article = {
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    image: [`${SITE_URL}${post.cover.src.src}`],
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: post.author ? { "@type": "Person", name: post.author } : club,
    publisher: { ...club, logo: { "@type": "ImageObject", url: `${SITE_URL}/brand/logo.png` } },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}${path}` },
    articleSection: categoryLabel(post.category),
    inLanguage: "en",
    ...(post.keywords && { keywords: post.keywords.join(", ") }),
  };
  const questions = post.body.flatMap((block) => (block.type === "faq" ? block.items : []));
  const faq = questions.length > 0 && {
    "@type": "FAQPage",
    mainEntity: questions.map((q) => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: { "@type": "Answer", text: plainText(q.answer) },
    })),
  };
  const jsonLd = { "@context": "https://schema.org", "@graph": faq ? [article, faq] : [article] };

  return (
    <main className="bg-[#F1EAEA] min-h-screen">
      <script
        type="application/ld+json"
        // Escaped so text in an article can never close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Navbar mode="dark" />

      <article>
        <ArticleHeader post={post} readingMinutes={readingMinutes(post)} />
        <div className="px-6 md:px-12 lg:px-16 py-10 md:py-14">
          <div className="max-w-5xl mx-auto">
            <ArticleBody blocks={post.body} />
            <div className="max-w-2xl mt-12 md:mt-16 pt-8 border-t border-[#0B3E80]/15">
              <ShareButtons title={post.title} path={path} />
            </div>
          </div>
        </div>
      </article>

      <ArticleNav newer={newer} older={older} />
      <RelatedPosts posts={related} />
      <Footer />
    </main>
  );
}
