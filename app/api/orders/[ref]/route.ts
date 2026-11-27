// app/api/orders/[ref]/route.ts
//
// GET /api/orders/:ref?t=<token>[&a=…]: the order page polls this for the
// payment state. The token (lib/payments/token.ts) is required, so a guessed
// reference reveals nothing. The answer comes from the order sheet, never from
// the browser, so a customer can't talk their order into "paid".
//
// While a payment is open, each check also asks the provider about it, so the
// order settles even if the bank's or BOB's own notification never arrives:
//   card  &a=<gateway attempt>      (the attempt id itself names the order)
//   BOB   &a=<request>&s=<sig>…     (every request the page sent, newest last,
//                                    each signed by lib/payments/bob.ts)

import { NextResponse } from "next/server";
import { reconcileBobAttempts } from "@/lib/payments/bob";
import { isBobOrderId } from "@/lib/payments/bob-api";
import { reconcileCardAttempt, referenceOfAttempt } from "@/lib/payments/card";
import { loadOrder, publicView } from "@/lib/payments/orders";
import { isValidAttemptSignature, isValidOrderToken } from "@/lib/payments/token";
import { clientIp, createLimiter } from "@/lib/store/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };
/** An open order page checks every 3 s; this leaves room for a few tabs. */
const perIp = createLimiter({ windowMs: 60_000, max: 120 });
const perOrder = createLimiter({ windowMs: 60_000, max: 60 });
const MAX_BOB_REQUESTS = 5;

export async function GET(request: Request, { params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const reference = decodeURIComponent(ref);
  const { searchParams } = new URL(request.url);

  if (!isValidOrderToken(reference, searchParams.get("t"))) {
    return NextResponse.json({ ok: false, error: "not found" }, { status: 404, headers: NO_STORE });
  }
  // After the token check, so nobody can lock someone else's order page out.
  if (perIp(clientIp(request)) || perOrder(reference)) {
    return NextResponse.json({ ok: false, error: "slow down" }, { status: 429, headers: NO_STORE });
  }

  const result = await loadOrder(reference);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.notFound ? "not found" : "unavailable" },
      { status: result.notFound ? 404 : 503, headers: NO_STORE },
    );
  }

  const loaded = result.loaded;
  const method = loaded.order.payment.method;
  const open = loaded.status === "PENDING PAYMENT" || loaded.status === "PAYMENT FAILED";

  if (open && method === "bob-wallet") {
    // Also after a failure, when the customer has sent a new request.
    const as = searchParams.getAll("a");
    const ss = searchParams.getAll("s");
    const attempts = as
      .map((a, i) => ({ a, s: ss[i] }))
      .filter(({ a, s }) => isBobOrderId(a) && isValidAttemptSignature(reference, a, s))
      .slice(-MAX_BOB_REQUESTS)
      .map(({ a }) => a);
    if (attempts.length) {
      const reconciled = await reconcileBobAttempts(reference, attempts, "poll", loaded);
      if (reconciled.status) loaded.status = reconciled.status;
    }
  }

  const cardAttempt = searchParams.get("a");
  if (loaded.status === "PENDING PAYMENT" && method === "card" && referenceOfAttempt(cardAttempt) === reference) {
    const reconciled = await reconcileCardAttempt(reference, cardAttempt as string, "poll", loaded);
    if (reconciled.status) loaded.status = reconciled.status;
  }

  return NextResponse.json({ ok: true, order: publicView(reference, loaded) }, { headers: NO_STORE });
}
