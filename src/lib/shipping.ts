import { shippingConfig as c } from "./site";

export function isEastMalaysia(state: string) {
  return c.eastStates.includes(state);
}

export function shippingFor(state: string, subtotalAfterDiscount: number) {
  const east = isEastMalaysia(state);
  const free = east ? c.eastFreeFrom : c.westFreeFrom;
  if (subtotalAfterDiscount >= free) return 0;
  return east ? c.eastRate : c.westRate;
}

export function codAllowed(state: string, total: number) {
  return c.codEnabled && !isEastMalaysia(state) && total <= c.codMaxTotal;
}

export function normalisePhone(raw: string) {
  const d = raw.replace(/[\s\-()]/g, "");
  if (/^\+?601\d{8,9}$/.test(d)) return d.startsWith("+") ? d : "+" + d;
  if (/^01\d{8,9}$/.test(d)) return "+6" + d;
  return null;
}
