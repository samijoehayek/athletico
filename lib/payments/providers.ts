// lib/payments/providers.ts
//
// Server-only. The one place that knows which payment methods exist, which are
// switched on, and how to start or re-check a payment for each.
//
// A method is offered at checkout only when its provider is configured (its
// credentials are set). Real providers:
//   bob-wallet  BOB Finance merchant checkout API (lib/payments/bob.ts)
// Whish (Whish Pay) and neo (neo Online Gateway, Bank Audi) have none yet: both
// give their API documentation only to approved merchants, so there is nothing
// to build against (docs/STORE.md, section 3.2). When it arrives, add a file
// like bob.ts and an entry in PROVIDERS.
//
// The SIMULATOR stands in for a method while its credentials are pending, so the
// whole order lifecycle (pending → paid / failed → confirmed) can be exercised
// against the real order sheet. It is on only when PAYMENTS_SIMULATOR=1 AND the
// deployment is not production; a production deployment can never offer it.

import { bobProvider } from "./bob";
import { PAYMENT_METHODS, type PaymentMethodId, type PaymentNextStep } from "./methods";
import { orderPageUrl, orderToken } from "./token";

/** The parts of a stored order a provider needs. */
export interface PayableOrder {
  reference: string;
  totalUSD: number;
  customer: { name: string; email: string };
  payment: { method: PaymentMethodId; mobile?: string; simulated?: boolean };
}

export type StartResult =
  | { ok: true; next: PaymentNextStep }
  /** `error` is shown to the customer; `code` lets the order page explain it (BOB). */
  | { ok: false; error: string; code?: string };

interface PaymentProvider {
  /** Credentials present, so the method can be offered. */
  configured(): boolean;
  /** No real money can move: the simulator, or a provider's test system. */
  isTest(): boolean;
  /** Begin (or restart, after a failure) the payment for an order. */
  start(order: PayableOrder): Promise<StartResult>;
}

export function simulatorEnabled(): boolean {
  return process.env.PAYMENTS_SIMULATOR === "1" && process.env.VERCEL_ENV !== "production";
}

/** Sends the customer to the simulator page, whatever method they chose. */
const simulator: PaymentProvider = {
  configured: simulatorEnabled,
  isTest: () => true,
  async start(order) {
    const params = new URLSearchParams({ ref: order.reference, t: orderToken(order.reference) });
    return { ok: true, next: { kind: "redirect", url: `/store/pay/simulate?${params}` } };
  },
};

const PROVIDERS: Partial<Record<PaymentMethodId, PaymentProvider>> = {
  "bob-wallet": bobProvider,
};

function providerFor(method: PaymentMethodId): PaymentProvider | null {
  const real = PROVIDERS[method];
  if (real?.configured()) return real;
  return simulatorEnabled() ? simulator : null;
}

/** Methods to offer at checkout, in display order. */
export function availableMethods(): PaymentMethodId[] {
  return (Object.keys(PAYMENT_METHODS) as PaymentMethodId[]).filter((m) => providerFor(m) !== null);
}

/** Orders paid by a test method are tagged as tests in the sheet and emails. */
export function isTestPayment(method: PaymentMethodId): boolean {
  return providerFor(method)?.isTest() ?? false;
}

export async function startPayment(order: PayableOrder): Promise<StartResult> {
  const provider = providerFor(order.payment.method);
  if (!provider) return { ok: false, error: "This payment method isn't available right now." };
  return provider.start(order);
}

export { orderPageUrl };
