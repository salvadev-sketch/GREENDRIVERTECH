import { NextFunction, Request, Response } from "express";
import { DASHBOARD_ROLES, rolesOf, StaffRole } from "../../../shared/roles.js";
import { firebaseAuth } from "../firebase.js";

export interface StaffUser { uid: string; email?: string; role: StaffRole }
export type StaffRequest = Request & { staff?: StaffUser };

/** Verifies the Firebase ID token (Authorization: Bearer ...) and checks the role claim. */
export const requireRole = (...allowed: readonly StaffRole[]) =>
  async (req: StaffRequest, res: Response, next: NextFunction) => {
    const token = req.header("authorization")?.match(/^Bearer (.+)$/i)?.[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      // true = also refuse sessions the owner has ended (password reset, account turned off, role change).
      const decoded = await firebaseAuth().verifyIdToken(token, true);
      const mine = rolesOf(decoded);
      const role = allowed.find((x) => mine.includes(x));
      if (!role) {
        return res.status(403).json({ error: "Forbidden" });
      }
      if (decoded.mustChange) return res.status(403).json({ error: "Change your temporary password first" });
      req.staff = { uid: decoded.uid, email: decoded.email, role };
      return next();
    } catch {
      return res.status(401).json({ error: "Unauthorized" });
    }
  };

export const shopAdmin = requireRole(...DASHBOARD_ROLES.shop);
export const garageAdmin = requireRole(...DASHBOARD_ROLES.garage);
export const ownerOnly = requireRole("owner");
