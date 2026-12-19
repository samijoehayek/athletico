// lib/payments/methods.ts
//
// How a customer can pay. Isomorphic: the checkout renders it, the order route
// validates against it.
//
// The store takes cash on collection only (Dec 2026): the customer pays at the
// branch when they collect. App payments are being prepared on the
// `payment-gateways` branch.

export type PaymentMethodId = "cash";

export interface PaymentMethodInfo {
  id: PaymentMethodId;
  label: string;
  /** One line under the label at checkout. */
  blurb: string;
  /** Written into the order sheet's METHOD / PAYMENT columns. */
  sheetLabel: string;
}

export const PAYMENT_METHODS: Record<PaymentMethodId, PaymentMethodInfo> = {
  cash: {
    id: "cash",
    label: "Cash on collection",
    blurb: "Pay in cash when you collect your order at your branch.",
    sheetLabel: "Cash on collection",
  },
};

export function isPaymentMethodId(value: unknown): value is PaymentMethodId {
  return value === "cash";
}

/**
 * Payment state as recorded in the Orders tab of the order sheet. A cash order
 * stays PENDING PAYMENT until staff mark it PAID at collection.
 */
export type PaymentStatus = "PENDING PAYMENT" | "PAID" | "PAYMENT FAILED" | "REFUNDED";
