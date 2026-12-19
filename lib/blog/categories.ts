// lib/blog/categories.ts
//
// The blog's sections, in the order the filter shows them.

export const CATEGORIES = [
  { id: "academy", label: "Academy" },
  { id: "tournaments", label: "Tournaments" },
  { id: "club-news", label: "Club news" },
  { id: "olympique-lyonnais", label: "Olympique Lyonnais" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export function categoryLabel(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)!.label;
}
