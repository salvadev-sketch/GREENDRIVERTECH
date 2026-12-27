/** Garage services and vehicle types. Prices are NOT listed: the garage quotes after inspection.
 *  We do not run an academy or school, so there is no training service. */
export const GARAGE_SERVICES = ["BEV service", "HEV service", "Diagnostics", "Maintenance", "Car paint & body", "AC", "Consulting"] as const;
export type GarageService = (typeof GARAGE_SERVICES)[number];
export const VEHICLE_TYPES = ["BEV", "HEV"] as const;
export type VehicleType = (typeof VEHICLE_TYPES)[number];
/** Services about a car need a vehicle type; consulting does not. */
export const needsVehicle = (service: string) => service !== "Consulting";
export const isGarageService = (s: string): s is GarageService => (GARAGE_SERVICES as readonly string[]).includes(s);
