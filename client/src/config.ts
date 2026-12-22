import { useEffect, useState } from "react";
import { api } from "./api";
import type { ShopConfig } from "../../shared/types";

export function useConfig(): ShopConfig {
  const [cfg, setCfg] = useState<ShopConfig>({
    chinaDepositPercent: 50, deliveryFee: 0,
    momoNumber: "[MTN MOMO NUMBER]", momoName: "[MTN MOMO ACCOUNT NAME]", airtelNumber: "[AIRTEL MONEY NUMBER]", airtelName: "[AIRTEL MONEY ACCOUNT NAME]",
    bkAccountName: "[BK ACCOUNT NAME]", bkAccountNumber: "[BK ACCOUNT NUMBER]", usdRwfRate: 0, pickupAddress: "[YOUR ADDRESS]",
  });
  useEffect(() => { api<ShopConfig>("/config").then(setCfg).catch(() => undefined); }, []);
  return cfg;
}
