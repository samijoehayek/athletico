// lib/payments/methods.ts
//
// The ways a customer can pay, as shown at checkout. Isomorphic: the browser
// renders these, the server validates against the same ids. Which methods are
// actually offered is decided on the server (lib/payments/providers.ts) from
// the credentials that are configured, so a method without credentials never
// appears.

export type PaymentMethodId = "bob-wallet" | "whish" | "neo";

export interface PaymentMethodInfo {
  id: PaymentMethodId;
  label: string;
  /** One line under the label at checkout. */
  blurb: string;
  /** Under the "Place order" button: what happens next, so it's no surprise. */
  next: string;
  /** Written into the order sheet's METHOD / PAYMENT columns. */
  sheetLabel: string;
}

/** In display order. */
export const PAYMENT_METHODS: Record<PaymentMethodId, PaymentMethodInfo> = {
  "bob-wallet": {
    id: "bob-wallet",
    label: "BOB Wallet",
    blurb: "Enter your BOB Finance mobile number, then approve the payment in the BOB app.",
    next: "You'll approve the payment in your BOB Finance app.",
    sheetLabel: "BOB Wallet",
  },
  // Whish and neo have no provider yet (lib/payments/providers.ts): their
  // payment documentation is only given to approved merchants. Only the
  // simulator can offer them, and the wording is to be checked against the
  // real payment pages.
  whish: {
    id: "whish",
    label: "Whish",
    blurb: "Pay from your Whish account.",
    next: "You'll continue to Whish to approve the payment, then come back here.",
    sheetLabel: "Whish",
  },
  neo: {
    id: "neo",
    label: "neo",
    blurb: "Pay from your neo account (Bank Audi's digital bank).",
    next: "You'll continue to neo to approve the payment, then come back here.",
    sheetLabel: "neo",
  },
};

export function isPaymentMethodId(value: unknown): value is PaymentMethodId {
  return typeof value === "string" && Object.hasOwn(PAYMENT_METHODS, value);
}

/**
 * What the customer is told when BOB refuses a payment request outright. The
 * keys travel in the order page URL (?why=), never the text itself.
 */
export const BOB_REFUSALS = {
  "no-wallet":
    "We couldn't find a BOB Finance wallet for that mobile number. Check the number, or use the one your BOB app is registered with.",
  balance: "Your BOB wallet doesn't have enough balance for this order. Top it up and try again.",
  other: "BOB Finance couldn't send the payment request just now. Please try again in a minute.",
} as const;

export type BobRefusalCode = keyof typeof BOB_REFUSALS;

/** Payment state as recorded in the Orders tab of the order sheet. */
export type PaymentStatus = "PENDING PAYMENT" | "PAID" | "PAYMENT FAILED" | "REFUNDED";

/** What the browser does after an order has been created. */
export type PaymentNextStep =
  /** Leave the site for a payment page (today, only the simulator). */
  | { kind: "redirect"; url: string }
  /** Stay on the order page and wait (BOB: the customer approves in the app). */
  | { kind: "await"; url: string };
