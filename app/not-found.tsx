// app/not-found.tsx
//
// Any unknown URL, and any product that no longer exists (notFound() in
// app/store/[slug]). In the site's own style instead of Next's default page.

import type { Metadata } from "next";
import Link from "next/link";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";

export const metadata: Metadata = {
  title: "Page not found — Athletico Sports Club",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="bg-[#F1EAEA] min-h-screen">
      <Navbar mode="dark" />
      <section className="max-w-3xl mx-auto px-6 md:px-12 py-20 md:py-28">
        <p className="text-[#2B87C8] text-xs uppercase tracking-[0.28em] mb-3">Error 404</p>
        <h1 className="text-[#0B3E80] font-extrabold uppercase text-4xl sm:text-5xl md:text-6xl leading-[0.9] mb-6">
          This page doesn&apos;t exist
        </h1>
        <p className="font-[family-name:var(--font-outfit)] text-[#0B3E80]/70 text-base mb-10 max-w-lg leading-relaxed">
          The link may be old or mistyped. If you were looking for your order, use the link from
          the page you saw after checkout, or contact us quoting your order reference.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-8 py-4 bg-[#0B3E80] text-white hover:bg-[#2B87C8] font-bold uppercase text-sm tracking-[0.14em] transition-colors"
          >
            Home
          </Link>
          <Link
            href="/store"
            className="px-8 py-4 border-2 border-[#0B3E80] text-[#0B3E80] hover:bg-[#0B3E80] hover:text-white font-bold uppercase text-sm tracking-[0.14em] transition-colors"
          >
            Store
          </Link>
        </div>
      </section>
      <Footer />
    </main>
  );
}
