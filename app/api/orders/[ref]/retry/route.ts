// app/api/orders/[ref]/retry/route.ts
//
// POST /api/orders/:ref/retry  {t, mobile?}: restart the payment for an order
// whose payment failed, was cancelled or expired, or (BOB) whose request never
// reached the app. Same order, same reference, same rows in the sheet; only a
// new payment attempt. For BOB the customer may give a different BOB number.
// Refused once an order is paid.

import { NextResponse } from "next/server";
import { loadOrder } from "@/lib/payments/orders";
import { orderPageUrl, startPayment } from "@/lib/payments/providers";
import { isValidOrderToken } from "@/lib/payments/token";
import { isValidLebanesePhone } from "@/lib/store/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const reference = decodeURIComponent(ref);

  let body: { t?: unknown; mobile?: unknown } = {};
  try {
    body = (await request.json()) ?? {};
  } catch {
    // Treated as a missing token below.
  }
  if (!isValidOrderToken(reference, body.t)) {
    return NextResponse.json({ ok: false, error: "not found" }, { status: 404 });
  }

  const result = await loadOrder(reference);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: "We couldn't load your order. Please try again in a minute." },
      { status: 503 },
    );
  }

  const { status, order } = result.loaded;
  if (status === "PAID") {
    // Already paid (e.g. a callback landed after the page showed "failed").
    return NextResponse.json({ ok: true, next: { kind: "await", url: orderPageUrl(reference) } });
  }
  if (status !== "PENDING PAYMENT" && status !== "PAYMENT FAILED") {
    return NextResponse.json(
      { ok: false, error: "This order can't be paid any more. Please contact us quoting your reference." },
      { status: 409 },
    );
  }

  let mobile = order.payment.mobile;
  const given = typeof body.mobile === "string" ? body.mobile.trim().slice(0, 40) : "";
  if (order.payment.method === "bob-wallet" && given) {
    if (!isValidLebanesePhone(given)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid Lebanese mobile number, e.g. 70 202 030." },
        { status: 422 },
      );
    }
    mobile = given;
  }

  const started = await startPayment({ ...order, payment: { ...order.payment, mobile } });
  if (!started.ok) {
    console.error("[orders] retry did not start", reference, started.error);
    return NextResponse.json({ ok: false, error: started.error }, { status: 502 });
  }
  return NextResponse.json({ ok: true, next: started.next });
}
