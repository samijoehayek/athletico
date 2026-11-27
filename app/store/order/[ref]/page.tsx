// app/store/order/[ref]/page.tsx
//
// /store/order/ATH-…?t=<token>. The token comes from checkout (and, later, the
// order emails); without it the page shows nothing about the order. It also
// carries the payment attempts it checks while it waits (a card attempt `a`, or
// BOB requests `a` + `s`), and a refused BOB request says why (`why`).

import type { Metadata } from "next";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import OrderConfirmation from "../../../components/store/OrderConfirmation";

export const metadata: Metadata = {
  title: "Your order — Athletico Store",
  robots: { index: false, follow: false },
};

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ ref: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { ref } = await params;
  const { t, a, s, why } = await searchParams;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const list = (v: unknown) => (Array.isArray(v) ? v : typeof v === "string" ? [v] : []);
  const signatures = list(s);
  const attempts = list(a).map((value, i) => ({ a: value, s: signatures[i] ?? "" }));

  return (
    <main className="bg-[#F1EAEA] min-h-screen">
      <Navbar mode="dark" />
      <OrderConfirmation
        reference={decodeURIComponent(ref)}
        token={str(t)}
        attempts={attempts}
        why={str(why)}
      />
      <Footer />
    </main>
  );
}
