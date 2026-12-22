import { formatRwf, formatUsd, usdToRwf } from "./money.js";

/** Payment is manual: the customer pays the company, enters the transaction reference, and staff confirm. */
export const PAYMENT_METHODS = ["mtn_momo", "airtel_money", "bk"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  mtn_momo: "MTN MoMo", airtel_money: "Airtel Money", bk: "Bank of Kigali (BK)",
};

export interface PaymentDetails {
  momoNumber: string; momoName: string; airtelNumber: string; airtelName: string;
  bkAccountName: string; bkAccountNumber: string;
}

/** Where the customer sends the money, as lines of text. Placeholders show until the company sets real values. */
export function paymentInstructions(method: PaymentMethod, d: PaymentDetails): string[] {
  if (method === "mtn_momo") return [`Number: ${d.momoNumber}`, `Name: ${d.momoName}`];
  if (method === "airtel_money") return [`Number: ${d.airtelNumber}`, `Name: ${d.airtelName}`];
  return [`Account name: ${d.bkAccountName}`, `Account number: ${d.bkAccountNumber}`];
}

/**
 * What to tell the customer to send. Shop parts and delivery are RWF. A China deposit is USD:
 * with an exchange rate it is converted to RWF and added (one amount to send); without one the dollar
 * amount is shown and the company confirms the RWF amount.
 */
export function amountToSend(t: { dueNowRwf: number; dueNowUsd: number }, usdRwfRate: number): string {
  if (t.dueNowUsd <= 0) return formatRwf(t.dueNowRwf);
  const rwfForDeposit = usdToRwf(t.dueNowUsd, usdRwfRate);
  if (rwfForDeposit !== undefined) return `${formatRwf(t.dueNowRwf + rwfForDeposit)} (includes the ${formatUsd(t.dueNowUsd)} deposit at 1 USD = ${formatRwf(usdRwfRate)})`;
  const usdPart = `the ${formatUsd(t.dueNowUsd)} deposit (we confirm the amount in RWF)`;
  return t.dueNowRwf > 0 ? `${formatRwf(t.dueNowRwf)} plus ${usdPart}` : usdPart;
}
