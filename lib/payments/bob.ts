// lib/payments/bob.ts
//
// Server-only. BOB Wallet payments for an order: sends the payment request to
// the customer's BOB app and settles the order sheet from what BOB reports.
//
// Two things ask BOB about a request, and both end up in reconcileBobAttempt:
//   - the order page, every few seconds while the customer approves in the app
//     (the main path: it works even where BOB can't reach this site);
//   - BOB's callback, the backup for a customer who closed the page.
// The callback isn't signed, so it's only a nudge: the request is always read
// back from BOB before anything changes. markPaid happens once, and a late
// failure never undoes a confirmed payment.
//
// Each request has its own BOB order id (20 digits, BOB's format). The order
// page URL and the callback URL carry it with a signature binding it to the
// order, which is how either finds the order with no database.

import { callOrderBook } from "../store/order-book";
import {
  bobComment,
  bobConfigured,
  bobIsTest,
  classifyBobOrder,
  createPaymentRequest,
  getPaymentRequest,
  newBobOrderId,
  toBobMobile,
} from "./bob-api";
import { BOB_REFUSALS as REFUSAL_MESSAGES, type PaymentStatus } from "./methods";
import { siteOrigin } from "./origin";
import { loadOrder, type LoadedOrder } from "./orders";
import type { PayableOrder, StartResult } from "./providers";
import { attemptSignature, orderPageUrl } from "./token";

export const bobProvider = {
  configured: bobConfigured,

  async start(order: PayableOrder): Promise<StartResult> {
    const mobile = toBobMobile(order.payment.mobile ?? "");
    if (!mobile) return { ok: false, code: "no-wallet", error: REFUSAL_MESSAGES["no-wallet"] };

    const attempt = newBobOrderId();
    const signature = attemptSignature(order.reference, attempt);
    const callbackURL = `${siteOrigin()}/api/payments/bob/callback/${encodeURIComponent(order.reference)}/${attempt}/${signature}`;

    const sent = await createPaymentRequest({
      orderId: attempt,
      mobile,
      amountUSD: order.totalUSD,
      comments: bobComment(order.reference),
      callbackURL,
    });
    if (!sent.ok) {
      console.error("[bob] request refused", order.reference, attempt, sent.code, sent.error);
      return { ok: false, code: sent.code, error: REFUSAL_MESSAGES[sent.code] };
    }

    console.info("[bob] request sent", order.reference, attempt);
    return {
      ok: true,
      next: { kind: "await", url: `${orderPageUrl(order.reference)}&a=${attempt}&s=${signature}` },
    };
  },
};

export type BobSource = "poll" | "callback";

/**
 * Brings the order sheet into line with BOB for one payment request.
 * `ok` is false only when it should be tried again (BOB or the sheet
 * unreachable); `status` is the order's payment state afterwards, when known.
 */
export async function reconcileBobAttempt(
  reference: string,
  attempt: string,
  source: BobSource,
  preloaded?: LoadedOrder,
): Promise<{ ok: boolean; status?: PaymentStatus }> {
  const bob = await getPaymentRequest(attempt);
  if (!bob.ok) {
    console.error("[bob] couldn't read the request", reference, attempt, bob.error);
    return { ok: false };
  }
  // BOB doesn't know it (yet): nothing to settle.
  if (!bob.order) return { ok: true, status: preloaded?.status };

  let loaded = preloaded;
  if (!loaded) {
    const stored = await loadOrder(reference);
    if (!stored.ok) {
      console.error("[bob] couldn't load the order", reference, attempt, stored.error);
      return { ok: stored.notFound }; // Retrying can't make a missing order appear.
    }
    loaded = stored.loaded;
  }

  const outcome = classifyBobOrder(bob.order, reference, loaded.order.totalUSD);

  if (outcome.state === "paid") {
    const method = `BOB Wallet${bobIsTest() ? " (test)" : ""}${bob.order.mobile ? ` · ${bob.order.mobile}` : ""}`;
    const paid = await callOrderBook({
      action: "markPaid",
      reference,
      payment: { method, reference: attempt, gatewayId: attempt },
    });
    if (!paid.ok) {
      // BOB has the money and the sheet doesn't know. Keep everything needed to
      // fix it by hand; the next poll or BOB's callback retries may get through.
      console.error("[bob] UNRECORDED PAYMENT", reference, attempt, method, paid.error);
      return { ok: false };
    }
    if (paid.secondPayment) {
      console.error("[bob] SECOND PAYMENT for a paid order, refund it", reference, attempt);
    }
    return { ok: true, status: "PAID" };
  }

  if (outcome.state === "mismatch") {
    console.error("[bob] MISMATCH", reference, attempt, outcome.detail);
    return { ok: true, status: loaded.status };
  }

  if (outcome.state === "failed") {
    // Only the order page marks a failure: it knows which request is the
    // current one. A callback about an older request that was rejected or
    // expired must not fail an order whose newer request is still pending.
    if (source !== "poll" || loaded.status !== "PENDING PAYMENT") return { ok: true, status: loaded.status };
    const failed = await callOrderBook({ action: "markFailed", reference, reason: outcome.reason });
    if (!failed.ok) {
      console.error("[bob] couldn't mark the order failed", reference, attempt, failed.error);
      return { ok: false };
    }
    return { ok: true, status: "PAYMENT FAILED" };
  }

  // Still waiting for the customer. After a failed attempt the sheet still says
  // PAYMENT FAILED, but the page is waiting on this newer request, so it shows
  // the order as pending; the sheet catches up once BOB reports the outcome.
  return { ok: true, status: "PENDING PAYMENT" };
}
