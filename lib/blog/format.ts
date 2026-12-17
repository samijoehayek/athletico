// lib/blog/format.ts
//
// Kept apart from posts.ts so client components can format a date without
// pulling every article into the browser.

/** "12 December 2026". Dates are calendar days, so they are read as UTC to avoid a shift. */
export function formatDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
