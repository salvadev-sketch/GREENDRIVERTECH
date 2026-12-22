/** Business settings read from the environment (placeholders until real values are decided). */
export const shopConfig = () => ({
  chinaDepositPercent: Number(process.env.CHINA_DEPOSIT_PERCENT ?? 50),
  deliveryFee: Number(process.env.DELIVERY_FEE ?? 0),
  // Placeholders are shown until the real values are set in the environment.
  momoNumber: process.env.MOMO_NUMBER ?? "[MTN MOMO NUMBER]",
  momoName: process.env.MOMO_NAME ?? "[MTN MOMO ACCOUNT NAME]",
  airtelNumber: process.env.AIRTEL_NUMBER ?? "[AIRTEL MONEY NUMBER]",
  airtelName: process.env.AIRTEL_NAME ?? "[AIRTEL MONEY ACCOUNT NAME]",
  bkAccountName: process.env.BK_ACCOUNT_NAME ?? "[BK ACCOUNT NAME]",
  bkAccountNumber: process.env.BK_ACCOUNT_NUMBER ?? "[BK ACCOUNT NUMBER]",
  usdRwfRate: Number(process.env.USD_RWF_RATE ?? 0) || 0, // RWF per 1 USD; 0 = not set
  pickupAddress: process.env.PICKUP_ADDRESS ?? "[YOUR ADDRESS]",
});

/** Share of each marketplace sale the company keeps (a seller can have their own rate). */
export const defaultCommissionPercent = () => Math.min(100, Math.max(0, Number(process.env.COMMISSION_PERCENT ?? 10)));
