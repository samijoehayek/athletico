// lib/payments/bob.ts
//
// Server-only. BOB Wallet payments for an order: sends the payment request to
// the customer's BOB app and settles the order sheet from what BOB reports.
//
// Two things ask BOB about requests, and both end up in reconcileBobAttempts:
//   - the order page, every few seconds while the customer approves in the app
//     (the main path: it works even where BOB can't reach this site). It sends
//     every request it made ("Send it again" makes a new one while the old one
//     can still be approved), so an approval of any of them is seen;
//   - BOB's callback, the backup for a customer who closed the page.
// The callback isn't signed, so it's only a nudge: requests are always read
// back from BOB before anything changes. markPaid happens once (a second paid
// request is flagged for a refund), and a late failure never undoes a payment.
//
// Each request has its own BOB order id (20 digits, BOB's format). The order
// page URL and the callback URL carry it with a signature binding it to the
// order, which is how either finds the order with no database.

import { callOrderBook, callOrderBookPersistently } from "../store/order-book";
import { createLimiter } from "../store/rate-limit";
import {
  bobComment,
  bobConfigured,
  bobIsTest,
  classifyBobOrder,
  createPaymentRequest,
  getPaymentRequest,
  newBobOrderId,
  toBobMobile,
  type BobOutcome,
} from "./bob-api";
import { BOB_REFUSALS as REFUSAL_MESSAGES, type PaymentStatus } from "./methods";
import { siteOrigin } from "./origin";
import { loadOrder, type LoadedOrder } from "./orders";
import type { PayableOrder, StartResult } from "./providers";
import { attemptSignature, orderPageUrl } from "./token";

// Each request rings someone's phone, and the number comes from the checkout
// form, so nobody gets more than a few requests in a short time.
const perMobile = createLimiter({ windowMs: 10 * 60_000, max: 4 });

export const bobProvider = {
  configured: bobConfigured,
  isTest: bobIsTest,

  async start(order: PayableOrder): Promise<StartResult> {
    const mobile = toBobMobile(order.payment.mobile ?? "");
    if (!mobile) return { ok: false, code: "no-wallet", error: REFUSAL_MESSAGES["no-wallet"] };
    if (perMobile(mobile)) {
      console.warn("[bob] too many requests for one number", order.reference);
      return {
        ok: false,
        error: "Several payment requests were already sent to this number. Please wait a few minutes and try again.",
      };
    }

    const attempt = newBobOrderId();
    const signature = attemptSignature(order.reference, attempt);
    const callbackURL = `${siteOrigin()}/api/payments/bob/callback/${encodeURIComponent(order.reference)}/${attempt}/${signature}`;
    const waitingPage = `${orderPageUrl(order.reference)}&a=${attempt}&s=${signature}`;

    const sent = await createPaymentRequest({
      orderId: attempt,
      mobile,
      amountUSD: order.totalUSD,
      comments: bobComment(order.reference),
      callbackURL,
    });

    if (!sent.ok && !sent.refused) {
      // No answer (timeout, network): BOB may have created the request and
      // pushed it anyway. Ask before telling the customer nothing happened.
      const check = await getPaymentRequest(attempt);
      if (!check.ok || check.order) {
        console.warn("[bob] no answer to the request, waiting on it anyway", order.reference, attempt, sent.error);
        return { ok: true, next: { kind: "await", url: waitingPage } };
      }
    }
    if (!sent.ok) {
      console.error("[bob] request refused", order.reference, attempt, sent.code, sent.error);
      return { ok: false, code: sent.code, error: REFUSAL_MESSAGES[sent.code] };
    }

    console.info("[bob] request sent", order.reference, attempt);
    return { ok: true, next: { kind: "await", url: waitingPage } };
  },
};

export type BobSource = "poll" | "callback";

/**
 * Brings the order sheet into line with BOB for an order's requests, the
 * newest last. `ok` is false only when it should be tried again (BOB or the
 * sheet unreachable); `status` is the payment state to show, when known.
 */
export async function reconcileBobAttempts(
  reference: string,
  attempts: string[],
  source: BobSource,
  preloaded?: LoadedOrder,
): Promise<{ ok: boolean; status?: PaymentStatus }> {
  const lookups = await Promise.all(attempts.map((a) => getPaymentRequest(a)));
  const unreachable = lookups.some((l) => !l.ok);
  if (unreachable) console.error("[bob] couldn't read a request", reference, attempts.join(","));
  const known = lookups.flatMap((l, i) => (l.ok && l.order ? [{ attempt: attempts[i], order: l.order }] : []));
  // BOB doesn't know any of them (yet): nothing to settle.
  if (known.length === 0) return { ok: !unreachable, status: preloaded?.status };

  let loaded = preloaded;
  if (!loaded) {
    const stored = await loadOrder(reference);
    if (!stored.ok) {
      console.error("[bob] couldn't load the order", reference, stored.error);
      return { ok: stored.notFound }; // Retrying can't make a missing order appear.
    }
    loaded = stored.loaded;
  }

  // A test system can't settle a real order, nor the live one a test order:
  // the order's test tag is fixed when it's placed.
  if (Boolean(loaded.order.payment.simulated) !== bobIsTest()) {
    console.error("[bob] TEST/LIVE MISMATCH, not settling", reference, attempts.join(","));
    return { ok: true, status: loaded.status };
  }

  const outcomes = known.map((k) => ({ ...k, outcome: classifyBobOrder(k.order, reference, loaded.order.totalUSD) }));

  let paidNow = false;
  for (const { attempt, order, outcome } of outcomes) {
    if (outcome.state === "mismatch") console.error("[bob] MISMATCH", reference, attempt, outcome.detail);
    if (outcome.state !== "paid") continue;
    const method = `BOB Wallet${bobIsTest() ? " (test)" : ""}${order.mobile ? ` · ${order.mobile}` : ""}`;
    const paid = await callOrderBookPersistently({
      action: "markPaid",
      reference,
      payment: { method, reference: attempt, gatewayId: attempt },
    });
    if (!paid.ok) {
      // BOB has the money and the sheet doesn't know. Keep everything needed to
      // fix it by hand; the next check or BOB's callback retries may get through.
      console.error("[bob] UNRECORDED PAYMENT", reference, attempt, method, paid.error);
      return { ok: false, status: loaded.status };
    }
    if (paid.secondPayment) console.error("[bob] SECOND PAYMENT for a paid order, refund it", reference, attempt);
    paidNow = true;
  }
  if (paidNow) return { ok: true, status: "PAID" };

  const latest = outcomes.find((o) => o.attempt === attempts[attempts.length - 1])?.outcome;
  const stillOpen = (o: BobOutcome) => o.state === "pending";

  // Only the order page marks a failure, and only when its newest request
  // failed and none of the older ones can still be approved: a callback about
  // one old rejected request must not fail an order that's still payable.
  if (latest?.state === "failed" && !outcomes.some((o) => stillOpen(o.outcome)) && !unreachable) {
    if (source !== "poll" || loaded.status !== "PENDING PAYMENT") return { ok: true, status: loaded.status };
    const failed = await callOrderBook({ action: "markFailed", reference, reason: latest.reason });
    if (!failed.ok) {
      console.error("[bob] couldn't mark the order failed", reference, failed.error);
      return { ok: false, status: loaded.status };
    }
    return { ok: true, status: "PAYMENT FAILED" };
  }

  // Something can still be approved. After a failed attempt the sheet still
  // says PAYMENT FAILED, but the page is waiting on a newer request, so it shows
  // the order as pending; the sheet catches up once BOB reports the outcome.
  if (outcomes.some((o) => stillOpen(o.outcome))) return { ok: !unreachable, status: "PENDING PAYMENT" };
  return { ok: !unreachable, status: loaded.status };
}
