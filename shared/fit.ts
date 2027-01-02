import type { Fit, Part } from "./types.js";

/** The car a customer is shopping for. Empty strings mean "not chosen yet". */
export interface CarChoice { make: string; model: string; year: string; vehicleType?: string }

/** A part as stored before `fits` existed: one make, one model, one list of years. */
interface LegacyPart { make?: string; model?: string; years?: number[] }

/** Does this part fit the chosen car? Universal parts fit every car; a fit with no years means all years. */
export function fitsCar(part: Pick<Part, "fits" | "universal">, car: CarChoice): boolean {
  if (!car.make && !car.vehicleType) return true;
  if (part.universal) return true;
  const year = Number(car.year);
  return (part.fits ?? []).some((f) =>
    // A fit saved without a vehicle type shows under both BEV and HEV.
    (!car.vehicleType || !f.vehicleType || f.vehicleType === car.vehicleType) &&
    (!car.make || f.make === car.make) && (!car.model || f.model === car.model) &&
    (!car.year || f.years.length === 0 || f.years.includes(year)));
}

/** Short text for cards: "All cars", or "Toyota Prius, Toyota Aqua +1 more". */
export function fitLabel(part: Pick<Part, "fits" | "universal">, max = 2): string {
  if (part.universal) return "All cars";
  const fits = part.fits ?? [];
  if (fits.length === 0) return "Ask us";
  const names = fits.slice(0, max).map((f) => `${f.make} ${f.model}`);
  return names.join(", ") + (fits.length > max ? ` +${fits.length - max} more` : "");
}

/** Every make and model the shop has a specific part for, with the years known for it. */
export function catalogue(parts: Pick<Part, "fits">[]): Fit[] {
  const seen = new Map<string, Fit>();
  for (const p of parts) {
    for (const f of p.fits ?? []) {
      const key = `${f.make}|${f.model}`;
      const entry = seen.get(key) ?? { make: f.make, model: f.model, years: [] };
      entry.years = [...new Set([...entry.years, ...f.years])].sort((a, b) => a - b);
      seen.set(key, entry);
    }
  }
  return [...seen.values()].sort((a, b) => (a.make + a.model).localeCompare(b.make + b.model));
}

/** Old parts (one make/model) become a one-item `fits` list. New parts pass through unchanged. */
export function toFits(part: LegacyPart & { fits?: Fit[] }): Fit[] {
  if (part.fits && part.fits.length) return part.fits;
  return part.make ? [{ make: part.make, model: part.model ?? "", years: part.years ?? [] }] : [];
}

/** "2010-2013, 2015" -> [2010, 2011, 2012, 2013, 2015]. Returns null when something is not a year. */
export function parseYears(text: string): number[] | null {
  const years = new Set<number>();
  for (const chunk of text.split(/[,\s]+/).filter(Boolean)) {
    const m = /^(\d{4})(?:-(\d{4}))?$/.exec(chunk);
    if (!m) return null;
    const from = Number(m[1]);
    const to = m[2] ? Number(m[2]) : from;
    if (to < from || to - from > 60) return null;
    for (let y = from; y <= to; y++) years.add(y);
  }
  return [...years].sort((a, b) => a - b);
}

/** [2010, 2011, 2012, 2015] -> "2010-2012, 2015". */
export function formatYears(years: number[]): string {
  const sorted = [...new Set(years)].sort((a, b) => a - b);
  const out: string[] = [];
  for (let i = 0; i < sorted.length; i++) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
    out.push(j > i ? `${sorted[i]}-${sorted[j]}` : String(sorted[i]));
    i = j;
  }
  return out.join(", ");
}

/**
 * One car per line: `Make | Model | Years`. Years are optional (leave out for all years)
 * and can use ranges, for example `Toyota | Prius | 2010-2013, 2015`.
 */
export function parseFits(text: string): { fits: Fit[]; error?: string } {
  const fits: Fit[] = [];
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  for (const [i, line] of lines.entries()) {
    const [make = "", model = "", years = ""] = line.split("|").map((s) => s.trim());
    if (!make || !model) return { fits: [], error: `Line ${i + 1}: write the car as "Make | Model | Years".` };
    const parsed = parseYears(years);
    if (!parsed) return { fits: [], error: `Line ${i + 1}: years must look like 2010-2013, 2015.` };
    fits.push({ make, model, years: parsed });
  }
  return { fits };
}

/** The reverse of parseFits, to show the current list in a text box. */
export function formatFits(fits: Fit[]): string {
  return (fits ?? []).map((f) => [f.make, f.model, formatYears(f.years)].filter(Boolean).join(" | ")).join("\n");
}

/** Keeps only well-formed fits from untrusted input (a request body). */
export function cleanFits(input: unknown): Fit[] {
  if (!Array.isArray(input)) return [];
  return input.flatMap((f): Fit[] => {
    if (!f || typeof f !== "object") return [];
    const { make, model, years, vehicleType } = f as Record<string, unknown>;
    if (typeof make !== "string" || typeof model !== "string" || !make.trim() || !model.trim()) return [];
    const ys = Array.isArray(years) ? years.map(Number).filter((y) => Number.isInteger(y) && y > 1900 && y < 2100) : [];
    return [{ ...(vehicleType === "BEV" || vehicleType === "HEV" ? { vehicleType } : {}), make: make.trim(), model: model.trim(), years: [...new Set(ys)].sort((a, b) => a - b) }];
  });
}

/** Parts under one heading per make, A to Z. A part for two makes shows under both. "All cars" and "Other" come last. */
export function groupByMake<T extends Pick<Part, "fits" | "universal">>(parts: T[], onlyMake = "", byModel = true): { make: string; items: T[] }[] {
  const groups = new Map<string, T[]>();
  const modelOf = (p: T, make: string) => (p.fits ?? []).find((f) => f.make === make)?.model ?? "";
  for (const p of parts) {
    const makes = p.universal ? ["All cars"] : [...new Set((p.fits ?? []).map((f) => f.make))];
    for (const m of makes.length ? makes : ["Other"]) {
      if (onlyMake && m !== onlyMake && m !== "All cars") continue;
      groups.set(m, [...(groups.get(m) ?? []), p]);
    }
  }
  const rank = (m: string) => (m === "All cars" ? 1 : m === "Other" ? 2 : 0);
  return [...groups.entries()]
    .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
    .map(([make, items]) => ({ make, items: byModel ? [...items].sort((a, b) => modelOf(a, make).localeCompare(modelOf(b, make))) : items }));
}
