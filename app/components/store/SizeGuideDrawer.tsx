"use client";

// app/components/store/SizeGuideDrawer.tsx
// Opens as a slide-over rather than a separate page so the customer never
// leaves the funnel to check a measurement.

import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { isKidsSize, SIZE_CHART } from "@/lib/store/sizes";

export default function SizeGuideDrawer({
  open,
  onClose,
  sizes,
  selected,
}: {
  open: boolean;
  onClose: () => void;
  /** The product's sizes: only their rows are shown. */
  sizes: string[];
  /** The size picked on the page, highlighted in the table. */
  selected: string | null;
}) {
  const rows = SIZE_CHART.filter((r) => sizes.includes(r.asia));
  const hasKids = rows.some((r) => isKidsSize(r.asia));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[10000]"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Size guide"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className="fixed top-0 right-0 h-full w-full sm:w-[440px] bg-[#F1EAEA] z-[10001] flex flex-col"
          >
            <header className="flex items-center justify-between px-6 py-5 border-b border-[#0B3E80]/15">
              <h2 className="text-[#0B3E80] font-bold uppercase text-lg tracking-wide">Size guide</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close size guide"
                className="w-10 h-10 border border-[#0B3E80]/30 text-[#0B3E80] flex items-center justify-center hover:bg-[#2B87C8] hover:border-[#2B87C8] hover:text-white transition-all"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              <p className="text-[#0B3E80]/60 text-sm mb-5 leading-relaxed">
                We use Asian sizing (first column). Find the size you usually wear in Europe, the
                US or Brazil to see which one to order.
                {hasKids && " Kids' sizes are the child's height in centimetres."}
              </p>

              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#0B3E80] text-white">
                    <th scope="col" className="text-left px-3 py-2.5 font-bold uppercase text-xs tracking-wider">
                      Asia (default)
                    </th>
                    <th scope="col" className="text-left px-3 py-2.5 font-bold uppercase text-xs tracking-wider">EU</th>
                    <th scope="col" className="text-left px-3 py-2.5 font-bold uppercase text-xs tracking-wider">USA</th>
                    <th scope="col" className="text-left px-3 py-2.5 font-bold uppercase text-xs tracking-wider">BRA</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => {
                    const isSelected = r.asia === selected;
                    // A rule between the kids' and adults' sizes, where numbers turn to letters.
                    const startsAdults = i > 0 && isKidsSize(rows[i - 1].asia) && !isKidsSize(r.asia);
                    return (
                      <tr
                        key={r.asia}
                        aria-current={isSelected ? "true" : undefined}
                        className={`${
                          isSelected ? "bg-[#2B87C8]/15" : i % 2 ? "bg-white/60" : ""
                        } ${startsAdults ? "border-t-2 border-[#0B3E80]/25" : ""}`}
                      >
                        <th scope="row" className="text-left px-3 py-2.5 font-bold text-[#0B3E80]">
                          {r.asia}
                        </th>
                        <td className="px-3 py-2.5 text-[#0B3E80]/70">{r.eu}</td>
                        <td className="px-3 py-2.5 text-[#0B3E80]/70">{r.usa}</td>
                        <td className="px-3 py-2.5 text-[#0B3E80]/70">{r.bra}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
