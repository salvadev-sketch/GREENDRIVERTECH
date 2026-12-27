import type { ReactNode } from "react";

export const icon = { width: 32, height: 32, viewBox: "0 0 24 24", fill: "none", stroke: "#0B6B4F", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Service cards. Names must match GARAGE_SERVICES in shared/garage.ts. */
export const services: { name: string; text: string; svg: ReactNode }[] = [
  { name: "BEV service", text: "Battery, motor, inverter and charging system repair for fully electric cars", svg: <path d="M13 3L5 14h6l-1 7 8-11h-6z" /> },
  { name: "HEV service", text: "Hybrid battery, hybrid system and engine-motor repair", svg: <><rect x="3" y="7" width="16" height="10" rx="2" /><path d="M21 10v4" /></> },
  { name: "Diagnostics", text: "Scan and read fault codes on EV and hybrid systems", svg: <path d="M3 12h4l2-6 4 12 2-6h6" /> },
  { name: "Maintenance", text: "Brakes, suspension, fluids, cooling and regular checks", svg: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /></> },
  { name: "Car paint & body", text: "Dents, scratches, panel repair and repainting", svg: <path d="M4 4h12v6H4zM16 7h3v6h-9v4M10 17v3" /> },
  { name: "AC", text: "Cooling check, gas refill, compressor and pipe repair", svg: <path d="M12 3v18M4 7.5l16 9M4 16.5l16-9" /> },
  { name: "Consulting", text: "Advice before you buy, import or repair an EV or hybrid", svg: <path d="M4 5h16v11H9l-5 4z" /> },
];
