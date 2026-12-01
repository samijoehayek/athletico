"use client";

// app/components/store/OrderConfirmation.tsx
//
// The order page: where every customer lands after checkout. Payment is cash
// on collection (Dec 2026), so an order the sheet has recorded is confirmed
// (clause 5.3 of the Terms): the page says so, with the amount to bring and the
// branch. It reads the order from the sheet (via /api/orders/:ref), never from
// the browser, and retries for a while if the sheet is briefly unreachable.

import Link from "next/link";
import { useEffect, useState } from "react";
import type { PublicOrder } from "@/lib/payments/orders";
import { formatUSD } from "@/lib/store/pricing";

type Load =
  | { state: "loading" }
  | { state: "ready"; order: PublicOrder }
  | { state: "not-found" }
  | { state: "unavailable" };

/** Retry an unreachable sheet every 4 s, for up to two minutes. */
const RETRY_MS = 4_000;
const GIVE_UP_MS = 2 * 60_000;

export default function OrderConfirmation({ reference, token }: { reference: string; token: string }) {
  const [load, setLoad] = useState<Load>(token ? { state: "loading" } : { state: "not-found" });

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const startedAt = Date.now();

    async function fetchOrder(): Promise<Load> {
      try {
        const res = await fetch(
          `/api/orders/${encodeURIComponent(reference)}?t=${encodeURIComponent(token)}`,
          { cache: "no-store" },
        );
        if (res.status === 404) return { state: "not-found" };
        const data = await res.json();
        return data.ok ? { state: "ready", order: data.order } : { state: "unavailable" };
      } catch {
        return { state: "unavailable" };
      }
    }

    async function tick() {
      const next = await fetchOrder();
      if (cancelled) return;
      setLoad(next);
      if (next.state === "unavailable" && Date.now() - startedAt < GIVE_UP_MS) {
        timer = setTimeout(tick, RETRY_MS);
      }
    }

    tick();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [reference, token]);

  return (
    <section className="w-full bg-[#F1EAEA] px-6 md:px-12 lg:px-16 py-12 md:py-20">
      <div className="max-w-3xl mx-auto">
        {load.state === "loading" && <Heading kicker="Your order" title="One moment" />}

        {load.state === "not-found" && (
          <>
            <Heading kicker="Your order" title="We can't find this order" />
            <Lead>
              The link may be incomplete. Use the link from your order email, or contact us quoting your
              reference.
            </Lead>
            <Reference value={reference} />
          </>
        )}

        {load.state === "unavailable" && (
          <>
            <Heading kicker="Your order" title="Still checking" />
            <Lead>We couldn&apos;t load your order just now. This page keeps trying; you can also refresh it.</Lead>
            <Reference value={reference} />
          </>
        )}

        {load.state === "ready" && <ReadyView order={load.order} />}

        <div className="mt-10">
          <Link
            href="/store"
            className="text-[#2B87C8] hover:text-[#0B3E80] text-sm uppercase tracking-wider underline underline-offset-4 transition-colors"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </section>
  );
}

function ReadyView({ order }: { order: PublicOrder }) {
  const total = formatUSD(order.totalUSD);

  return (
    <>
      {order.simulated && (
        <p className="mb-6 inline-block bg-[#FFE400] text-[#0B3E80] text-[10px] font-bold uppercase tracking-[0.18em] px-2.5 py-1">
          Test order · not a real order
        </p>
      )}

      {order.status === "PENDING PAYMENT" && (
        <>
          <Heading kicker="Order confirmed" title={`Thank you, ${order.firstName}`} />
          <Lead>
            Your order is confirmed. Pay <strong>{total}</strong> in cash when you collect it at{" "}
            <strong>{order.branchName}</strong>. We&apos;ll call you when it&apos;s ready.
          </Lead>
        </>
      )}

      {order.status === "PAID" && (
        <>
          <Heading kicker="Order paid" title={`Thank you, ${order.firstName}`} />
          <Lead>
            Your payment of <strong>{total}</strong> was received. We&apos;ll call you when your order is
            ready at <strong>{order.branchName}</strong>, if it isn&apos;t already in your hands.
          </Lead>
        </>
      )}

      {order.status === "PAYMENT FAILED" && (
        <>
          <Heading kicker="Your order" title="This order isn't active" />
          <Lead>Please contact us quoting your reference, and we&apos;ll sort it out.</Lead>
        </>
      )}

      {order.status === "REFUNDED" && (
        <>
          <Heading kicker="Your order" title="This order was refunded" />
          <Lead>The payment for this order has been refunded.</Lead>
        </>
      )}

      <div className="mt-6">
        <Reference value={order.reference} />
      </div>

      <div className="border border-[#0B3E80]/20 bg-white">
        <h2 className="text-[#0B3E80] font-bold uppercase text-sm tracking-wider px-5 py-4 border-b border-[#0B3E80]/15">
          {order.playerName ? `Order for ${order.playerName}` : "Your order"}
        </h2>
        <div className="px-5 py-4 space-y-3">
          {order.lines.map((l, i) => (
            <div key={i} className="flex justify-between gap-4 text-sm">
              <span className="font-[family-name:var(--font-outfit)] text-[#0B3E80]/75">
                {l.qty}× {l.name}{" "}
                <span className="text-[#0B3E80]/45">
                  ({l.size}
                  {l.colourwayName ? `, ${l.colourwayName}` : ""})
                </span>
                {(l.personalisation?.name || l.personalisation?.number) && (
                  <span className="block text-[#0B3E80]/55 text-xs uppercase mt-0.5">
                    {l.personalisation?.name} {l.personalisation?.number}
                  </span>
                )}
              </span>
              <span className="text-[#0B3E80] font-medium shrink-0">{formatUSD(l.lineTotalUSD)}</span>
            </div>
          ))}
        </div>
        <div className="px-5 py-4 border-t border-[#0B3E80]/15 text-sm space-y-1.5">
          <Row label="Subtotal" value={formatUSD(order.subtotalUSD)} />
          <Row label={`Collection — ${order.branchName}`} value="Free" />
          <div className="flex justify-between pt-2 mt-1 border-t border-[#0B3E80]/15">
            <span className="text-[#0B3E80] font-bold uppercase tracking-wider">
              {order.status === "PENDING PAYMENT" ? "To pay at collection" : "Total"}
            </span>
            <span className="text-[#0B3E80] font-bold text-lg">{total}</span>
          </div>
          <p className="font-[family-name:var(--font-outfit)] text-[#0B3E80]/50 text-xs pt-3">
            {order.collectionEta} at {order.branchName}. Bring your order reference
            {order.status === "PENDING PAYMENT" ? ` and ${total} in cash` : ""} when you collect.
          </p>
        </div>
      </div>
    </>
  );
}

function Heading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <>
      <p className="text-[#2B87C8] text-xs uppercase tracking-[0.28em] mb-3">{kicker}</p>
      <h1 className="text-[#0B3E80] font-extrabold uppercase text-4xl sm:text-5xl md:text-6xl leading-[0.9] mb-4">
        {title}
      </h1>
    </>
  );
}

function Lead({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-[family-name:var(--font-outfit)] text-[#0B3E80]/70 text-base mb-6 max-w-xl leading-relaxed">
      {children}
    </p>
  );
}

function Reference({ value }: { value: string }) {
  return (
    <div className="border-2 border-[#0B3E80] bg-white px-6 py-5 mb-8 inline-block">
      <p className="text-[#0B3E80]/55 text-xs uppercase tracking-[0.2em] mb-1">Your reference</p>
      <p className="text-[#0B3E80] font-extrabold text-2xl md:text-3xl tracking-wide">{value}</p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-[#0B3E80]/60">{label}</span>
      <span className="text-[#0B3E80]">{value}</span>
    </div>
  );
}
