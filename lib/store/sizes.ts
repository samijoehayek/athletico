// lib/store/sizes.ts
//
// The supplier's size chart ("SIZES CHART.pdf", Lock, Nov 2026), copied as
// written. The club orders and labels in the ASIA column ("Asia (default)" in
// the size guide), so those are the sizes customers pick; the other columns
// help them find theirs. Kids' sizes are the child's height in cm, as on the
// club's order sheet. Which sizes each product comes in is in the catalogue.

export interface SizeChartRow {
  asia: string;
  eu: string;
  usa: string;
  bra: string;
}

export const SIZE_CHART: SizeChartRow[] = [
  { asia: "110", eu: "4", usa: "2", bra: "7XS" },
  { asia: "120", eu: "6", usa: "4", bra: "6XS" },
  { asia: "130", eu: "8", usa: "6", bra: "5XS" },
  { asia: "140", eu: "10", usa: "8", bra: "4XS" },
  { asia: "150", eu: "12", usa: "10", bra: "3XS" },
  { asia: "160", eu: "14", usa: "12", bra: "2XS" },
  { asia: "S", eu: "XS", usa: "14", bra: "14" },
  { asia: "M", eu: "S", usa: "XS", bra: "P" },
  { asia: "L", eu: "M", usa: "S", bra: "M" },
  { asia: "XL", eu: "L", usa: "M", bra: "G" },
  { asia: "2XL", eu: "XL", usa: "L", bra: "XG" },
  { asia: "3XL", eu: "2XL", usa: "XL", bra: "2XG" },
];

/** Kids' sizes are the numeric (height) rows; adults' are the letters. */
export function isKidsSize(size: string): boolean {
  return /^\d+$/.test(size);
}

export const KIDS_SIZES = SIZE_CHART.map((r) => r.asia).filter(isKidsSize);
export const ADULT_SIZES = SIZE_CHART.map((r) => r.asia).filter((s) => !isKidsSize(s));

/** True when the product is sized from the chart, so the size guide applies. */
export function usesSizeChart(sizes: string[]): boolean {
  return sizes.some((s) => SIZE_CHART.some((r) => r.asia === s));
}
