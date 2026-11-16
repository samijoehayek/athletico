// app/store/order/[ref]/page.tsx
//
// /store/order/ATH-…?t=<token>. The token comes from checkout (and, later, the
// order emails); without it the page shows nothing about the order. A BOB
// payment adds the request it's waiting on (a, s), and a refused one says why.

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
  searchParams: Promise<{ t?: string; a?: string; s?: string; why?: string }>;
}) {
  const { ref } = await params;
  const { t, a, s, why } = await searchParams;
  const str = (v: unknown) => (typeof v === "string" ? v : "");

  return (
    <main className="bg-[#F1EAEA] min-h-screen">
      <Navbar mode="dark" />
      <OrderConfirmation
        reference={decodeURIComponent(ref)}
        token={str(t)}
        attempt={a && s ? { a: str(a), s: str(s) } : null}
        why={str(why)}
      />
      <Footer />
    </main>
  );
}
