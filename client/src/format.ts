import { currencyOf, formatMoney, formatRwf, formatUsd } from "../../shared/money";

/** Shop amounts are RWF, China amounts are USD. They are never converted or added together. */
export const rwf = formatRwf;
export const usd = formatUsd;
/** Price of one part: RWF for shop parts, USD for China parts. */
export const partPrice = (p: { price: number; source: "shop" | "china" }) => formatMoney(p.price, currencyOf(p.source));

/** "Total due now": RWF for shop parts and delivery, plus the USD deposit for China parts when there is one. */
export const dueNowText = (t: { dueNowRwf: number; dueNowUsd: number }) =>
  t.dueNowUsd > 0 ? (t.dueNowRwf > 0 ? `${rwf(t.dueNowRwf)} + ${usd(t.dueNowUsd)}` : usd(t.dueNowUsd)) : rwf(t.dueNowRwf);
