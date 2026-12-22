import { roundUsd } from "./money.js";

export interface PricedItem { price: number; qty: number; source: "shop" | "china" }
/**
 * Shop amounts are RWF; China amounts are USD. They are kept apart and never added together.
 * `dueNowRwf` = shop parts + delivery. `dueNowUsd` = China deposit.
 */
export interface Totals {
  shopSubtotalRwf: number; deliveryFeeRwf: number; dueNowRwf: number;
  chinaSubtotalUsd: number; depositUsd: number; dueNowUsd: number;
}

/**
 * Shop parts are paid in full now (RWF). China parts pay only a deposit now
 * (depositPercent of their USD price); the balance is settled after the quote.
 * `deliveryFee` is in RWF.
 */
export function computeTotals(items: PricedItem[], depositPercent: number, deliveryFee: number, delivery: boolean): Totals {
  const sum = (src: "shop" | "china") =>
    items.filter((i) => i.source === src).reduce((n, i) => n + i.price * i.qty, 0);
  const shopSubtotalRwf = Math.round(sum("shop"));
  const chinaSubtotalUsd = roundUsd(sum("china"));
  const depositUsd = roundUsd((chinaSubtotalUsd * depositPercent) / 100);
  const deliveryFeeRwf = delivery ? deliveryFee : 0;
  return { shopSubtotalRwf, deliveryFeeRwf, dueNowRwf: shopSubtotalRwf + deliveryFeeRwf, chinaSubtotalUsd, depositUsd, dueNowUsd: depositUsd };
}
