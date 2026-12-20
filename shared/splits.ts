import type { Split } from "./types.js";

export interface SplitItem { price: number; qty: number; source: "shop" | "china"; sellerId?: string; sellerName?: string }

/**
 * Works out what each marketplace seller earns from an order. Only shop parts owned by a seller count:
 * the company's own parts and China parts earn the company everything. The commission is rounded to a
 * whole franc and the seller gets the rest, so commission + net always equals the sale.
 * `percents` holds per-seller overrides; everyone else pays `defaultPercent`.
 */
export function computeSplits(items: SplitItem[], defaultPercent: number, percents: Record<string, number | undefined> = {}): Split[] {
  const bySeller = new Map<string, { name: string; gross: number }>();
  for (const i of items) {
    if (!i.sellerId || i.source !== "shop") continue;
    const cur = bySeller.get(i.sellerId) ?? { name: i.sellerName ?? "", gross: 0 };
    cur.gross += i.price * i.qty;
    bySeller.set(i.sellerId, cur);
  }
  return [...bySeller].map(([sellerId, { name, gross }]) => {
    const pct = Math.min(100, Math.max(0, percents[sellerId] ?? defaultPercent));
    const commission = Math.round((gross * pct) / 100);
    return { sellerId, sellerName: name, gross, commissionPercent: pct, commission, net: gross - commission, fulfilment: "pending", payout: "unpaid" };
  });
}
