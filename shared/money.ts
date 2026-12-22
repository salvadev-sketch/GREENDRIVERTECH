/**
 * Two currencies are used. Shop parts and delivery are in Rwandan francs (RWF, whole francs).
 * Parts ordered from China, and China quotes and deposits, are in US dollars (USD, cents allowed).
 * Amounts are never converted between the two: a cart with both shows both.
 */
export type Currency = "RWF" | "USD";
export const currencyOf = (source: "shop" | "china"): Currency => (source === "china" ? "USD" : "RWF");

/** Round to whole francs. */
export const roundRwf = (n: number) => Math.round(n);
/** Round to cents (avoids 0.1 + 0.2 style errors by rounding after scaling). */
export const roundUsd = (n: number) => Math.round(n * 100) / 100;

const group = (n: number, digits: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** "45,000 RWF" */
export const formatRwf = (n: number) => `${group(roundRwf(n), 0)} RWF`;
/** "$350.00" */
export const formatUsd = (n: number) => `$${group(roundUsd(n), 2)}`;
export const formatMoney = (n: number, c: Currency) => (c === "USD" ? formatUsd(n) : formatRwf(n));

/** USD to whole RWF at the company's rate. Returns undefined when no rate is set (rate 0 or less). */
export const usdToRwf = (usd: number, rate: number): number | undefined => (rate > 0 ? roundRwf(usd * rate) : undefined);
