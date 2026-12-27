import type { ReactNode } from "react";

export const icon = { width: 32, height: 32, viewBox: "0 0 24 24", fill: "none", stroke: "#0B6B4F", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Service cards. Names must match GARAGE_SERVICES in shared/garage.ts. */
export const services: { name: string; text: string; svg: ReactNode }[] = [
  { name: "BEV service", text: "Battery, motor, inverter and charging system repair for fully electric cars", svg: <path d="M13 3L5 14h6l-1 7 8-11h-6z" /> },
  { name: "HEV service", text: "Hybrid battery, hybrid system and engine-motor repair", svg: <><rect x="3" y="7" width="16" height="10" rx="2" /><path d="M21 10v4" /></> },
  { name: "Diagnostics", text: "Scan and read fault codes on EV and hybrid systems", svg: <path d="M3 12h4l2-6 4 12 2-6h6" /> },
  { name: "Maintenance", text: "Brakes, suspension, fluids, AC and cooling, regular checks", svg: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /></> },
  { name: "Consulting", text: "Advice before you buy, import or repair an EV or hybrid", svg: <path d="M4 5h16v11H9l-5 4z" /> },
  { name: "Training", text: "Practical training on EV and hybrid systems", svg: <path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5" /> },
];
