// lib/legal/terms.ts
//
// The Terms and Conditions of Sale currently in force. The /terms page, its
// PDF download and the checkout checkbox all read from here, so the text a
// customer reads, downloads and accepts is always the same version.
//
// Publishing a new version (when the club sends updated terms):
//   1. Keep the club's document in docs/legal/, then convert its text into a
//      new `terms-of-sale-<yyyy-mm-dd>.ts` data file (same shape as the current
//      one). The previous data file can go; git keeps it.
//   2. Point TERMS_SECTIONS / TERMS_TITLE below at the new file and bump
//      TERMS_VERSION (id, label, date, pdf).
//   3. Regenerate the PDF:  scripts/build-terms-pdf.sh <running site URL>
//   4. Keep the old PDF in /public/legal if real orders were placed under that
//      version: orders record the version id they were accepted under.

export { TERMS_SECTIONS, TERMS_TITLE } from "./terms-of-sale-2026-12-03-online";

export type TermsBlock =
  | { kind: "clause"; number: string; text: string }
  | { kind: "subheading"; number: string; text: string }
  | { kind: "paragraph"; text: string };

export interface TermsSection {
  number: string;
  title: string;
  blocks: TermsBlock[];
}

export const TERMS_VERSION = {
  /** Stored on every order as the version the customer accepted. */
  // The club's text verbatim, with online payment. Main publishes the same
  // text with cash on collection as "2026-12-03"; this id keeps the two apart
  // on orders until this branch is merged.
  id: "2026-12-03-online",
  label: "Version 4",
  publishedOn: "3 December 2026",
  /** Generated from the /terms page by scripts/build-terms-pdf.sh. */
  pdf: "/legal/athletico-terms-of-sale-2026-12-03-online.pdf",
} as const;

export const TERMS_PATH = "/terms";
