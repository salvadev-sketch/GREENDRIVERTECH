/** Part categories, in the order the shop shows them. */
export const PART_CATEGORIES = ["Hybrid & EV battery", "12V battery", "Motor & inverter", "Charging", "Electrical & sensors", "AC & cooling",
  "Brakes", "Suspension & steering", "Filters & fluids", "Body & lights", "Tyres & wheels", "Tools & accessories", "Other"] as const;
export type PartCategory = (typeof PART_CATEGORIES)[number];

/** Matches a typed category ignoring capitals and spaces; undefined when it is not on the list. */
export function findCategory(text: string): PartCategory | undefined {
  const t = text.trim().toLowerCase();
  return t === "suspension" ? "Suspension & steering" : PART_CATEGORIES.find((c) => c.toLowerCase() === t);
}
