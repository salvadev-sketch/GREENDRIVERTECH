import { NextFunction, Request, Response } from "express";
import { isStaffRole } from "../../../shared/roles.js";
import { firebaseAuth } from "../firebase.js";
import { Seller } from "../models/index.js";

export type SignedInRequest = Request & { user?: { uid: string; email?: string } };
export type SellerRequest = SignedInRequest & { seller?: { id: string; name: string; businessName: string } };

const bearer = (req: Request) => req.header("authorization")?.match(/^Bearer (.+)$/i)?.[1];

/** Like signedIn, but never refuses: guests continue without `req.user`. Used so a signed-in customer's orders are linked to them. */
export async function optionalUser(req: SignedInRequest, _res: Response, next: NextFunction) {
  const token = bearer(req);
  if (token) {
    try { const d = await firebaseAuth().verifyIdToken(token); req.user = { uid: d.uid, email: d.email }; } catch { /* a bad token is treated as a guest */ }
  }
  next();
}

/** Any signed-in Firebase user (used when someone applies to become a seller). */
export async function signedIn(req: SignedInRequest, res: Response, next: NextFunction) {
  const token = bearer(req);
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    const d = await firebaseAuth().verifyIdToken(token);
    req.user = { uid: d.uid, email: d.email };
    return next();
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
}

/**
 * An approved seller. Checks the Firebase role claim AND the database record, so suspending a seller
 * takes effect at once even while their old token is still valid.
 */
export async function sellerOnly(req: SellerRequest, res: Response, next: NextFunction) {
  const token = bearer(req);
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    const d = await firebaseAuth().verifyIdToken(token);
    if (!isStaffRole(d.role) || d.role !== "seller") return res.status(403).json({ error: "Forbidden" });
    const s = await Seller.findOne({ uid: d.uid, status: "approved" });
    if (!s) return res.status(403).json({ error: "Your seller account is not approved" });
    req.user = { uid: d.uid, email: d.email };
    req.seller = { id: String(s._id), name: s.businessName ?? "", businessName: s.businessName ?? "" };
    return next();
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
}
