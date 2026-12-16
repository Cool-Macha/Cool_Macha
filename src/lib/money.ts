export function rm(sen: number): string {
  const v = sen / 100;
  return "RM" + (Number.isInteger(v) ? v.toString() : v.toFixed(2));
}

export function discountPct(price: number, compareAt?: number | null): number {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}
