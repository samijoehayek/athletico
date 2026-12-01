// app/api/orders/route.ts
//
// Creates an order and starts its payment. It exists for four reasons, in order
// of importance:
//
//   1. Price integrity. The browser sends product IDs and quantities — never
//      prices. Every total is recomputed here from the catalogue, so a crafted
//      request cannot buy a $45 jersey for $1.
//   2. Credential safety. The order-book URL and its shared secret never reach
//      the client bundle.
//   3. Reliability. A server-to-server call to Google has no CORS class of bug.
//   4. Abuse control. Honeypot, rate limiting and payload validation live here.
//
// There is no database: the order sheet (via lib/store/order-book.ts) is the
// store of record. The order is written there BEFORE the payment starts, so a
// payment can never exist for an order the club doesn't have; if the sheet
// can't be reached, the customer gets an error and nothing is charged.

import { NextResponse } from "next/server";
import { getBranch } from "@/lib/branches";
import { TERMS_VERSION } from "@/lib/legal/terms";
import { isPaymentMethodId, PAYMENT_METHODS } from "@/lib/payments/methods";
import { availableMethods, isTestPayment, orderPageUrl, startPayment } from "@/lib/payments/providers";
import { orderToken } from "@/lib/payments/token";
import { callOrderBook } from "@/lib/store/order-book";
import { COLLECTION_ETA, priceCart } from "@/lib/store/pricing";
import { clientIp, createLimiter } from "@/lib/store/rate-limit";
import { TERMS_NOT_ACCEPTED, hasErrors, validateOrder } from "@/lib/store/validate";
import type { CustomerDetails, OrderPayload } from "@/lib/store/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_ITEMS = 40;

// Per instance (lib/store/rate-limit.ts): five orders a minute per connection.
const rateLimited = createLimiter({ windowMs: 60_000, max: 5 });

/** ATH-260911-K4P2 — short enough to read over the phone, unique in practice. */
function orderReference(): string {
  const d = new Date();
  const stamp = [d.getFullYear() % 100, d.getMonth() + 1, d.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no I/O/0/1
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const suffix = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  return `ATH-${stamp}-${suffix}`;
}

function clean(value: unknown, max = 240): string {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

export async function POST(request: Request) {
  const ip = clientIp(request);

  if (rateLimited(ip)) {
    return NextResponse.json(
      { ok: false, error: "Too many orders from this connection. Please wait a minute." },
      { status: 429 },
    );
  }

  let payload: OrderPayload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed request." }, { status: 400 });
  }
  if (!payload || typeof payload !== "object") {
    return NextResponse.json({ ok: false, error: "Malformed request." }, { status: 400 });
  }

  // A double tap, or a browser retrying, sends the same checkout twice. Each
  // checkout carries a one-time key: a repeat waits for the first request and
  // gets its answer, instead of placing a second order. Kept per instance, like
  // the rate limit; the checkout also blocks a second press on its own.
  const key = idempotencyKey(payload.idempotencyKey);
  if (key) {
    const seen = recentCheckouts.get(key);
    if (seen && Date.now() - seen.at < IDEMPOTENCY_MS) {
      const first = await seen.result;
      return NextResponse.json(first.body, { status: first.status });
    }
  }
  const result = placeOrder(payload, ip).then(async (res) => ({
    status: res.status,
    body: (await res.json()) as Placed["body"],
  }));
  if (key) rememberCheckout(key, result);
  const { status, body } = await result;
  // Only a placed order is final; after an error the customer may fix the form
  // and send the same checkout again.
  if (key && !body.ok) recentCheckouts.delete(key);
  return NextResponse.json(body, { status });
}

type Placed = { status: number; body: { ok: boolean } & Record<string, unknown> };

const IDEMPOTENCY_MS = 10 * 60_000;
const recentCheckouts = new Map<string, { at: number; result: Promise<Placed> }>();

function idempotencyKey(value: unknown): string | null {
  return typeof value === "string" && /^[A-Za-z0-9-]{16,64}$/.test(value) ? value : null;
}

function rememberCheckout(key: string, result: Promise<Placed>) {
  const now = Date.now();
  recentCheckouts.set(key, { at: now, result });
  if (recentCheckouts.size > 500) {
    for (const [k, v] of recentCheckouts) if (now - v.at >= IDEMPOTENCY_MS) recentCheckouts.delete(k);
  }
}

/** Validates, prices, records one order and starts its payment. */
async function placeOrder(payload: OrderPayload, ip: string): Promise<NextResponse> {
  // Honeypot: a bot fills every field it finds, a human never sees this one.
  // Answer 200 so the bot believes it succeeded and doesn't retry. Logged with
  // its reference, so a real customer caught by it (as happened when browser
  // autofill filled the old "company" trap) can be traced from the reference.
  if (clean(payload.hp)) {
    const decoy = orderReference();
    console.warn("[orders] honeypot tripped, order discarded", decoy, ip);
    return NextResponse.json({
      ok: true,
      reference: decoy,
      next: { kind: "await", url: `/store/order/${decoy}` },
    });
  }

  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    return NextResponse.json({ ok: false, error: "Your bag is empty." }, { status: 400 });
  }
  if (payload.items.length > MAX_ITEMS) {
    return NextResponse.json({ ok: false, error: "Too many items in one order." }, { status: 400 });
  }

  const customer: CustomerDetails = {
    name: clean(payload.customer?.name, 120),
    phone: clean(payload.customer?.phone, 40),
    email: clean(payload.customer?.email, 160),
    branch: clean(payload.customer?.branch, 40),
    playerName: clean(payload.customer?.playerName, 120) || undefined,
  };
  const method = isPaymentMethodId(payload.payment?.method) ? payload.payment.method : undefined;
  const mobile = method === "bob-wallet" ? clean(payload.payment?.mobile, 40) : undefined;

  const fieldErrors = validateOrder(customer, { method, mobile }, availableMethods());
  // Clause 1.2 of the Terms: no order without ticking the acceptance box.
  if (payload.termsAccepted !== true) fieldErrors.terms = TERMS_NOT_ACCEPTED;
  if (hasErrors(fieldErrors)) {
    return NextResponse.json(
      { ok: false, error: "Please check the highlighted fields.", fieldErrors },
      { status: 422 },
    );
  }

  // THE important line: prices come from the catalogue, never from the request.
  const priced = priceCart(payload.items);
  if (priced.lines.length === 0) {
    return NextResponse.json(
      { ok: false, error: priced.errors[0] ?? "Nothing in your bag is still available." },
      { status: 409 },
    );
  }

  // Validation has already rejected unknown branches.
  const branch = getBranch(customer.branch)!;
  // Collection is free: the total is the subtotal.
  const totalUSD = priced.subtotalUSD;
  // Validation has already rejected a missing or unavailable method.
  const paymentMethod = method!;

  const order = {
    reference: orderReference(),
    placedAt: new Date().toISOString(),
    customer,
    branchName: branch.name,
    collectionEta: COLLECTION_ETA,
    payment: {
      method: paymentMethod,
      label: PAYMENT_METHODS[paymentMethod].sheetLabel,
      mobile,
      // Marks orders paid through the simulator or the gateway's test profile,
      // so they can never be mistaken for real money in the sheet.
      simulated: isTestPayment(paymentMethod) || undefined,
    },
    // The version in force when the order was placed (clause 1.2: "We keep an
    // electronic record of your acceptance and of the version accepted").
    termsVersion: TERMS_VERSION.id,
    lines: priced.lines,
    subtotalUSD: priced.subtotalUSD,
    totalUSD,
    // Every order starts unpaid; only a verified payment moves it to PAID.
    status: "PENDING PAYMENT",
    unavailable: priced.errors,
  };

  // Record the order BEFORE any payment starts. If the order sheet can't be
  // reached, stop here: taking a payment for an order the club can't see is
  // worse than asking the customer to try again. The payload is logged in full
  // either way, so nothing is lost.
  let recorded = await callOrderBook({ action: "createOrder", order });
  // The sheet treats a known reference as a repeat of the same order. A new
  // order that drew an existing reference (rare: about a million are possible
  // per day) gets a fresh one, or it would be lost and its link would show
  // someone else's order.
  for (let i = 0; recorded.ok && recorded.duplicate && i < 3; i++) {
    console.warn("[orders] reference already used, drawing another", order.reference);
    order.reference = orderReference();
    recorded = await callOrderBook({ action: "createOrder", order });
  }
  const reference = order.reference;
  if (recorded.ok && recorded.duplicate) recorded = { ok: false, error: "no free reference" };
  if (!recorded.ok) {
    console.error("[orders] order book did not record", reference, recorded.error);
    console.error("[orders] UNRECORDED ORDER", JSON.stringify(order));
    return NextResponse.json(
      {
        ok: false,
        error:
          "We couldn't save your order just now, and nothing has been charged. Please try again in a minute.",
      },
      { status: 503 },
    );
  }

  const started = await startPayment({
    reference,
    totalUSD,
    customer: { name: customer.name, email: customer.email },
    payment: { method: paymentMethod, mobile },
  });
  if (!started.ok) {
    // The order exists (PENDING PAYMENT) but the payment couldn't start. Send
    // the customer to its page, which offers "try again" and, given a code
    // (BOB: no wallet on that number, not enough balance), explains why.
    console.error("[orders] payment did not start", reference, started.error);
    await callOrderBook({ action: "markFailed", reference, reason: started.error });
    const why = started.code ? `&why=${encodeURIComponent(started.code)}` : "";
    return NextResponse.json({
      ok: true,
      reference,
      token: orderToken(reference),
      next: { kind: "await", url: orderPageUrl(reference) + why },
    });
  }

  return NextResponse.json({ ok: true, reference, token: orderToken(reference), next: started.next });
}

export async function GET() {
  return NextResponse.json({ ok: false, error: "Method not allowed." }, { status: 405 });
}
