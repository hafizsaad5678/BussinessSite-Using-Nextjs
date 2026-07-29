import { CURRENCY, BRAND } from "./config";

export function formatPKR(amount: number | string | null | undefined): string {
  const n = typeof amount === "string" ? Number(amount) : (amount ?? 0);
  if (!Number.isFinite(n)) return `${CURRENCY.prefix}0`;
  return CURRENCY.prefix + new Intl.NumberFormat(CURRENCY.locale, { maximumFractionDigits: 0 }).format(n);
}

export { BRAND };
