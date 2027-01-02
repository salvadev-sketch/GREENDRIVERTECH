import { VEHICLE_TYPES } from "../../../shared/garage";
import type { Fit } from "../../../shared/types";

export interface CarRow { vehicleType: string; make: string; model: string; from: string; to: string }
export const emptyCar: CarRow = { vehicleType: "", make: "", model: "", from: "", to: "" };
const MAKES = ["Toyota", "Nissan", "Honda", "Hyundai", "Kia", "Mitsubishi", "Lexus", "Mazda", "Subaru", "Suzuki", "BMW", "Mercedes-Benz", "Volkswagen", "BYD", "Tesla", "Neta"];
const YEARS = Array.from({ length: new Date().getFullYear() - 1989 }, (_, i) => String(new Date().getFullYear() + 1 - i));

export const toRows = (fits: Fit[]): CarRow[] =>
  fits.map((f) => ({ vehicleType: f.vehicleType ?? "", make: f.make, model: f.model, from: String(f.years[0] ?? ""), to: String(f.years[f.years.length - 1] ?? "") }));

/** Turns the boxes into fits. An untouched row is ignored. `old` keeps year gaps (2010, 2012) when a car's years were not changed. */
export function fromRows(rows: CarRow[], old: Fit[] = []): { fits: Fit[]; error?: string } {
  const fits: Fit[] = [];
  for (const [i, r] of rows.entries()) {
    if (Object.values(r).every((v) => !v)) continue;
    if (!r.make || !r.model.trim()) return { fits: [], error: `Car ${i + 1}: choose the make and write the model.` };
    const from = Number(r.from || r.to), to = Number(r.to || r.from);
    if (to < from) return { fits: [], error: `Car ${i + 1}: "To year" is before "From year".` };
    const same = old.find((f) => f.make === r.make && f.model === r.model && f.years[0] === from && f.years[f.years.length - 1] === to);
    const years = same ? same.years : from ? Array.from({ length: to - from + 1 }, (_, n) => from + n) : [];
    fits.push({ make: r.make, model: r.model.trim(), years, ...(r.vehicleType ? { vehicleType: r.vehicleType as Fit["vehicleType"] } : {}) });
  }
  return { fits };
}

export default function CarsEditor({ rows, onChange }: { rows: CarRow[]; onChange: (rows: CarRow[]) => void }) {
  const set = (i: number, k: keyof CarRow, v: string) => onChange(rows.map((r, n) => (n === i ? { ...r, [k]: v } : r)));
  const select = (i: number, k: keyof CarRow, label: string, options: readonly string[], blank: string) => (
    <label className="field">{label}
      <select value={rows[i][k]} onChange={(e) => set(i, k, e.target.value)}>
        <option value="">{blank}</option>
        {[...new Set([...options, rows[i][k]])].filter(Boolean).map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
  return (
    <div className="stack" style={{ gap: 12 }}>
      {rows.map((r, i) => (
        <div key={i} className="fields3">
          {select(i, "vehicleType", "Vehicle type", VEHICLE_TYPES, "Select")}
          {select(i, "make", "Make", MAKES, "Select")}
          <label className="field">Model<input value={r.model} placeholder="e.g. Prius" maxLength={50} onChange={(e) => set(i, "model", e.target.value)} /></label>
          {select(i, "from", "From year", YEARS, "All years")}
          {select(i, "to", "To year", YEARS, "Same")}
          {rows.length > 1 && <button type="button" className="btn btn-outline btn-sm" onClick={() => onChange(rows.filter((_, n) => n !== i))}>Remove car</button>}
        </div>
      ))}
      <button type="button" className="btn btn-outline btn-sm" style={{ alignSelf: "flex-start" }} onClick={() => onChange([...rows, emptyCar])}>+ Add car</button>
      <span className="muted" style={{ fontSize: 13 }}>HEV includes plug-in hybrids.</span>
    </div>
  );
}
