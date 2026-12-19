// lib/payments/bob-api.ts
//
// Server-only client for BOB Finance's merchant checkout API (BoB Wallet
// Merchant APIs v3.1, "Business Merchant (Customer)"). The customer is
// identified by their mobile number; BOB pushes the payment request to their
// BOB app, where they approve or reject it. Knows nothing about orders or the
// sheet; lib/payments/bob.ts wires it to them.
//
// BOB only accepts calls from whitelisted IPs (HTTP 401 otherwise). Test and
// production differ by env vars only: the UAT host is sandbox.bob-finance.com,
// production is services.bob-finance.com:8443, each with its own API key.

import type { BobRefusalCode as RefusalCode } from "./methods";

const TIMEOUT_MS = 15_000;
const PRODUCTION_HOST = "services.bob-finance.com";

interface BobConfig {
  apiKey: string;
  baseUrl: string;
  merchantPath: string;
}

function config(): BobConfig | null {
  const apiKey = process.env.BOB_API_KEY?.trim();
  const baseUrl = process.env.BOB_BASE_URL?.trim().replace(/\/+$/, "");
  const merchantPath = process.env.BOB_MERCHANT_PATH?.trim();
  return apiKey && baseUrl && merchantPath ? { apiKey, baseUrl, merchantPath } : null;
}

/** True unless the credentials point at BOB's production host: no real money moves. */
export function bobIsTest(): boolean {
  const c = config();
  if (!c) return false;
  try {
    return new URL(c.baseUrl).hostname !== PRODUCTION_HOST;
  } catch {
    return true;
  }
}

/**
 * Credentials are present and safe to use here. Test credentials are refused on
 * production unless PAYMENTS_TEST_ON_PRODUCTION=1, because a test payment marks
 * an order as paid with no money; the switch does nothing with production ones.
 */
export function bobConfigured(): boolean {
  if (!config()) return false;
  if (!bobIsTest() || process.env.VERCEL_ENV !== "production") return true;
  return process.env.PAYMENTS_TEST_ON_PRODUCTION === "1";
}

/**
 * A Lebanese mobile number in BOB's format, +961 and 8 digits, or null. BOB's own
 * example is +96103390994: an 03 number keeps its 0, so a 7-digit national number
 * (3 390 994, typed without the 0) gets it back.
 */
export function toBobMobile(raw: string): string | null {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("00961")) digits = digits.slice(5);
  else if (digits.startsWith("961")) digits = digits.slice(3);
  if (digits.length === 7) digits = `0${digits}`;
  return /^\d{8}$/.test(digits) ? `+961${digits}` : null;
}

/** BOB's order id format: YYYYMMDDHHMMSS + 6 digits, unique per payment request. */
export function newBobOrderId(now = new Date()): string {
  const stamp = now.toISOString().replace(/\D/g, "").slice(0, 14);
  const random = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, "0");
  return stamp + random;
}

export function isBobOrderId(value: unknown): value is string {
  return typeof value === "string" && /^20\d{18}$/.test(value);
}

/** The comment BOB stores with the request and shows in the app. A-Z, 0-9, space, max 50. */
export function bobComment(reference: string): string {
  return `Athletico Store ${reference.replace(/[^A-Za-z0-9]+/g, " ")}`.slice(0, 50).trim();
}

type BobResponse<T> =
  | { res: true; response: T }
  | { res: false; responseError?: { errCode?: string; msg?: string; msgAPI?: string } };

type CallResult<T> =
  | { ok: true; response: T }
  /** `refused`: BOB answered and said no (errCode, a message for the customer). */
  | { ok: false; refused?: { code: string; msg: string; msgAPI: string }; error: string };

async function call<T>(c: BobConfig, endpoint: string, body: Record<string, unknown>): Promise<CallResult<T>> {
  const url = `${c.baseUrl}/Click2Pay/api/juno/callbacks/business/${encodeURIComponent(c.merchantPath)}/${endpoint}`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        preferred_locale: "en",
        Authorization: `bearer ${c.apiKey}`,
      },
      body: JSON.stringify({ epoch: String(Date.now()), ...body }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.status === 401) return { ok: false, error: "HTTP 401: API key refused or this server's IP isn't whitelisted" };
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
    const data = (await res.json()) as BobResponse<T>;
    if (data.res === true) return { ok: true, response: data.response };
    const e = data.responseError ?? {};
    return {
      ok: false,
      refused: { code: e.errCode ?? "", msg: e.msg ?? "", msgAPI: e.msgAPI ?? "" },
      error: `${e.errCode ?? "?"} ${e.msgAPI ?? e.msg ?? "refused"}`,
    };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export interface PaymentRequestInput {
  orderId: string;
  mobile: string;
  amountUSD: number;
  comments: string;
  callbackURL: string;
}

export type PaymentRequestResult =
  | { ok: true }
  /**
   * `refused`: BOB answered no, so no request exists. Otherwise BOB wasn't
   * reached or didn't answer (timeout), and the request may exist after all.
   */
  | { ok: false; refused: boolean; code: RefusalCode; error: string };

/** Asks BOB to push a payment request to the customer's BOB app. */
export async function createPaymentRequest(input: PaymentRequestInput): Promise<PaymentRequestResult> {
  const c = config();
  if (!c) return { ok: false, refused: true, code: "other", error: "BOB is not configured" };

  const result = await call<unknown>(c, "createPaymentOrder", {
    callbackURL: input.callbackURL,
    mobile: input.mobile,
    // Always the server's total, from the catalogue, never the browser's.
    amount: input.amountUSD.toFixed(2),
    currency: "USD",
    comments: input.comments,
    orderId: input.orderId,
  });
  if (result.ok) return { ok: true };
  if (!result.refused) return { ok: false, refused: false, code: "other", error: result.error };

  // BOB checks the wallet exists and has the balance before pushing the request.
  // The doc only documents "User does not exist"; the rest is read from the text.
  const text = `${result.refused?.msg ?? ""} ${result.refused?.msgAPI ?? ""}`;
  const code: RefusalCode = /does not exist|not found|not registered|no user/i.test(text)
    ? "no-wallet"
    : /balance|insufficient|funds/i.test(text)
      ? "balance"
      : "other";
  return { ok: false, refused: true, code, error: result.error };
}

/** BOB's record of a payment request. */
export interface BobPaymentOrder {
  orderId: string;
  mobile?: string;
  amount?: string | number;
  currency?: string;
  /** 1 pending, 0 success, -1 rejected or cancelled, -2 expired. A string in the doc's example. */
  status: string | number;
  comments?: string;
  expiry_date?: string;
  creationDate?: string;
}

export type LookupResult =
  /** `order` is null when BOB has no such request. */
  | { ok: true; order: BobPaymentOrder | null }
  | { ok: false; error: string };

export async function getPaymentRequest(orderId: string): Promise<LookupResult> {
  const c = config();
  if (!c) return { ok: false, error: "BOB is not configured" };
  const result = await call<BobPaymentOrder>(c, "paymentOrder/detail", { orderId });
  if (result.ok) return { ok: true, order: result.response };
  if (result.refused && /not found|does not exist/i.test(`${result.refused.msg} ${result.refused.msgAPI}`)) {
    return { ok: true, order: null };
  }
  return { ok: false, error: result.error };
}

export type BobOutcome =
  | { state: "paid" }
  | { state: "failed"; reason: string }
  | { state: "pending" }
  /** Doesn't belong to this order, or the amount is wrong. Needs a person, not code. */
  | { state: "mismatch"; detail: string };

/**
 * THE rule for BOB payments. An order is paid only if BOB itself reports the
 * request as successful, for this order (the comment carries its reference), in
 * full, in USD. The callback BOB sends isn't signed, so it never decides this.
 */
export function classifyBobOrder(order: BobPaymentOrder, reference: string, expectedTotalUSD: number): BobOutcome {
  if (order.comments !== undefined && order.comments !== bobComment(reference)) {
    return { state: "mismatch", detail: `request ${order.orderId} is for "${order.comments}", not ${reference}` };
  }
  // Compared as text: Number("") and Number(null) are 0, which would read a
  // missing status as "paid".
  const status = String(order.status ?? "").trim();
  if (status === "0") {
    const amount = Number(order.amount);
    if (order.currency !== "USD" || Math.abs(amount - expectedTotalUSD) > 0.001) {
      return { state: "mismatch", detail: `paid ${order.amount} ${order.currency}, order total ${expectedTotalUSD} USD` };
    }
    return { state: "paid" };
  }
  if (status === "-1") return { state: "failed", reason: "Rejected in the BOB app" };
  if (status === "-2") return { state: "failed", reason: "BOB payment request expired" };
  return { state: "pending" };
}
