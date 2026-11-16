// app/api/orders/[ref]/route.ts
//
// GET /api/orders/:ref?t=<token>[&a=<BOB request>&s=<signature>]: the order
// page polls this for the payment state. The token (lib/payments/token.ts) is required, so a guessed reference
// reveals nothing. The answer comes from the order sheet, never from the
// browser, so a customer can't talk their order into "paid".

import { NextResponse } from "next/server";
import { reconcileBobAttempt } from "@/lib/payments/bob";
import { isBobOrderId } from "@/lib/payments/bob-api";
import { loadOrder, publicView } from "@/lib/payments/orders";
import { isValidAttemptSignature, isValidOrderToken } from "@/lib/payments/token";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(request: Request, { params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const reference = decodeURIComponent(ref);
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("t");

  if (!isValidOrderToken(reference, token)) {
    return NextResponse.json({ ok: false, error: "not found" }, { status: 404, headers: NO_STORE });
  }

  const result = await loadOrder(reference);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.notFound ? "not found" : "unavailable" },
      { status: result.notFound ? 404 : 503, headers: NO_STORE },
    );
  }

  // BOB: while the customer approves in the app, each check asks BOB about the
  // request this page is waiting on (`a`, signed with `s` by lib/payments/bob.ts).
  // Also after a failure, when the customer has sent a new request.
  const loaded = result.loaded;
  const attempt = searchParams.get("a");
  if (
    (loaded.status === "PENDING PAYMENT" || loaded.status === "PAYMENT FAILED") &&
    loaded.order.payment.method === "bob-wallet" &&
    isBobOrderId(attempt) &&
    isValidAttemptSignature(reference, attempt, searchParams.get("s"))
  ) {
    const reconciled = await reconcileBobAttempt(reference, attempt, "poll", loaded);
    if (reconciled.status) loaded.status = reconciled.status;
  }

  return NextResponse.json({ ok: true, order: publicView(reference, loaded) }, { headers: NO_STORE });
}
