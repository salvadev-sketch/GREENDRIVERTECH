import type { Split } from "./types.js";

export interface SplitItem { price: number; qty: number; source: "shop" | "china"; sellerId?: string; sellerName?: string }

/**
 * Works out what each marketplace seller is owed from an order: the full price of their own parts.
 * Only shop parts owned by a seller count; the company's own parts and China parts are the company's.
 */
export function computeSplits(items: SplitItem[]): Split[] {
  const bySeller = new Map<string, { name: string; net: number }>();
  for (const i of items) {
    if (!i.sellerId || i.source !== "shop") continue;
    const cur = bySeller.get(i.sellerId) ?? { name: i.sellerName ?? "", net: 0 };
    cur.net += i.price * i.qty;
    bySeller.set(i.sellerId, cur);
  }
  return [...bySeller].map(([sellerId, { name, net }]) => ({ sellerId, sellerName: name, net, fulfilment: "pending", payout: "unpaid" }));
}
