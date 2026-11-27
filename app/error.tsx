"use client";

// app/error.tsx
//
// Shown when a page crashes while rendering, instead of a blank screen. Orders
// and payments are never decided in the browser, so nothing is lost: the
// customer can retry, and an order already placed still has its own page.

import Link from "next/link";
import { useEffect } from "react";
import Navbar from "./components/Navbar";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[page error]", error.digest ?? "", error);
  }, [error]);

  return (
    <main className="bg-[#F1EAEA] min-h-screen">
      <Navbar mode="dark" />
      <section className="max-w-3xl mx-auto px-6 md:px-12 py-20 md:py-28">
        <p className="text-[#2B87C8] text-xs uppercase tracking-[0.28em] mb-3">Something went wrong</p>
        <h1 className="text-[#0B3E80] font-extrabold uppercase text-4xl sm:text-5xl md:text-6xl leading-[0.9] mb-6">
          This page didn&apos;t load
        </h1>
        <p className="font-[family-name:var(--font-outfit)] text-[#0B3E80]/70 text-base mb-10 max-w-lg leading-relaxed">
          Please try again. If you were paying for an order, open its page again: it always shows
          whether the payment went through.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="px-8 py-4 bg-[#0B3E80] text-white hover:bg-[#2B87C8] font-bold uppercase text-sm tracking-[0.14em] transition-colors"
          >
            Try again
          </button>
          <Link
            href="/store"
            className="px-8 py-4 border-2 border-[#0B3E80] text-[#0B3E80] hover:bg-[#0B3E80] hover:text-white font-bold uppercase text-sm tracking-[0.14em] transition-colors"
          >
            Back to the store
          </Link>
        </div>
      </section>
    </main>
  );
}
