import { Router } from "express";
import { isStaffRole } from "../../../shared/roles.js";
import { firebaseAuth } from "../firebase.js";
import { garageAdmin, ownerOnly, shopAdmin, StaffRequest } from "../middleware/admin.js";
import { signPartUpload } from "../services/cloudinary.js";

const r = Router();

// Used by the dashboards after sign-in to confirm access.
r.get("/admin/shop/ping", shopAdmin, (_req, res) => res.json({ ok: true }));
r.get("/admin/garage/ping", garageAdmin, (_req, res) => res.json({ ok: true }));

// Shop staff: a short-lived signature so the browser can upload one part photo to Cloudinary.
r.post("/admin/uploads/sign", shopAdmin, (_req, res) => {
  const signed = signPartUpload();
  return signed ? res.json(signed) : res.status(503).json({ error: "Image uploads are not configured" });
});

// Owner only: give or remove a staff role. Body: { email, role } where role is a StaffRole or null.
r.post("/admin/roles", ownerOnly, async (req: StaffRequest, res) => {
  const { email, role } = req.body ?? {};
  if (typeof email !== "string" || (role !== null && !isStaffRole(role))) {
    return res.status(400).json({ error: "email and a valid role (or null) are required" });
  }
  if (role === "owner") return res.status(403).json({ error: "Owner is set only with the Firebase key" });
  if (role === "seller") return res.status(400).json({ error: "Approve sellers on the Sellers screen" });
  if (email.toLowerCase() === req.staff?.email?.toLowerCase()) return res.status(409).json({ error: "You cannot change your own role" });
  try {
    const auth = firebaseAuth();
    const user = await auth.getUserByEmail(email);
    await auth.setCustomUserClaims(user.uid, { ...user.customClaims, role: role ?? null, roles: null });
    await auth.revokeRefreshTokens(user.uid); // forces a fresh token with the new role
    return res.json({ ok: true, uid: user.uid, role });
  } catch {
    return res.status(404).json({ error: "User not found. Create the account in Firebase first." });
  }
});

export default r;
