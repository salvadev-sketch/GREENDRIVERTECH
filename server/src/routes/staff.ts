import { Router } from "express";
import { firebaseAuth } from "../firebase.js";
import { Staff } from "../models/index.js";
import { ownerOnly, StaffRequest } from "../middleware/admin.js";
import { checkId, validateBody } from "../middleware/validate.js";
import { staffCreate, staffPassword, staffPatch } from "../schemas.js";
import { createStaff } from "../services/staff.js";

const r = Router();
r.param("id", checkId);
const RECENT_SIGN_IN_SECONDS = 600;

// A staff member sets their own password (required at first sign-in). Needs a sign-in from the last 10 minutes.
r.post("/staff/password", validateBody(staffPassword), async (req, res) => {
  const token = req.header("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  const auth = firebaseAuth();
  const me = token ? await auth.verifyIdToken(token, true).catch(() => null) : null;
  if (!me) return res.status(401).json({ error: "Unauthorized" });
  if (!me.staffId) return res.status(403).json({ error: "Forbidden" });
  if (Date.now() / 1000 - me.auth_time > RECENT_SIGN_IN_SECONDS) return res.status(401).json({ error: "Sign in again, then change the password" });
  await auth.updateUser(me.uid, { password: req.body.password });
  const user = await auth.getUser(me.uid);
  await auth.setCustomUserClaims(me.uid, { ...user.customClaims, mustChange: false });
  await auth.revokeRefreshTokens(me.uid);
  res.json({ ok: true });
});

r.get("/admin/staff", ownerOnly, async (_req, res) => res.json(await Staff.find().sort({ staffId: 1 })));

r.post("/admin/staff", ownerOnly, validateBody(staffCreate), async (req, res) => res.status(201).json(await createStaff(req.body)));

// Owner: reset a password, or turn an account off and on. Not on your own account, so you cannot lock yourself out.
r.patch("/admin/staff/:id", ownerOnly, validateBody(staffPatch), async (req: StaffRequest, res) => {
  const s = await Staff.findById(req.params.id);
  if (!s) return res.status(404).json({ error: "Staff not found" });
  if (s.uid === req.staff!.uid) return res.status(409).json({ error: "You cannot do this to your own account" });
  const { password, active } = req.body;
  const auth = firebaseAuth();
  await auth.updateUser(s.uid, { ...(password ? { password } : {}), ...(active === undefined ? {} : { disabled: !active }) });
  if (password) {
    const user = await auth.getUser(s.uid);
    await auth.setCustomUserClaims(s.uid, { ...user.customClaims, mustChange: true });
  }
  await auth.revokeRefreshTokens(s.uid);
  if (active !== undefined) s.active = active;
  await s.save();
  res.json(s);
});

export default r;
