// lib/payments/origin.ts
//
// This site's public address, for the URLs payment providers send customers or
// callbacks back to. Never taken from the incoming request, whose Host header
// anyone can set.

export function siteOrigin(): string {
  const explicit = process.env.PAYMENTS_SITE_ORIGIN?.trim().replace(/\/+$/, "");
  if (explicit) return explicit;
  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return `http://localhost:${process.env.PORT ?? 3000}`;
}
