/** Turns what a customer typed ("788 433 076", "+250 788 433 076", "00250788433076") into +250788433076, or null if it is not a usable number. */
export function toE164(raw: string, countryCode = process.env.DEFAULT_COUNTRY_CODE ?? "250"): string | null {
  let p = raw.replace(/[\s\-().]/g, "");
  if (p.startsWith("00")) p = `+${p.slice(2)}`;
  if (!p.startsWith("+")) {
    p = p.replace(/^0+/, "");
    p = p.startsWith(countryCode) && p.length >= countryCode.length + 8 ? `+${p}` : `+${countryCode}${p}`;
  }
  return /^\+[1-9]\d{7,14}$/.test(p) ? p : null;
}
