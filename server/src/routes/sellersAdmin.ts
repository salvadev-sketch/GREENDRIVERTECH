import { Router } from "express";
import { firebaseAuth } from "../firebase.js";
import { Order, Part, Payout, Seller } from "../models/index.js";
import { ownerOnly, shopAdmin, StaffRequest } from "../middleware/admin.js";
import { checkId, validateBody } from "../middleware/validate.js";
import { payoutBody, sellerPatch } from "../schemas.js";
import type { PayoutSummary, Split } from "../../../shared/types.js";
import { canPayOut } from "../../../shared/orderState.js";

const r = Router();
r.param("id", checkId);

r.get("/admin/sellers", ownerOnly, async (_req, res) => res.json(await Seller.find().sort({ createdAt: -1 })));

// Shop staff (and the owner): a read-only list. Only these fields leave the database, so no email or payout details.
r.get("/shop/sellers", shopAdmin, async (_req, res) => res.json(await Seller.find({}, "businessName phone status").sort({ businessName: 1 })));

/**
 * Owner: approve, suspend or edit a seller. Approving gives the Firebase role "seller" (a staff account is never
 * overwritten); suspending removes it and hides the seller's parts until they are approved again.
 */
r.patch("/admin/sellers/:id", ownerOnly, validateBody(sellerPatch), async (req, res) => {
  const { status, businessName } = req.body;
  const s = await Seller.findById(req.params.id);
  if (!s) return res.status(404).json({ error: "Seller not found" });

  if (status && status !== s.status) {
    const auth = firebaseAuth();
    const user = await auth.getUser(s.uid ?? "");
    const role = user.customClaims?.role;
    const isStaff = !!role && role !== "seller";
    // A staff account is never given or stripped of a role here, but its shop can still be suspended.
    if (isStaff && status === "approved") return res.status(409).json({ error: "This account already has a staff role" });
    if (!isStaff) {
      await auth.setCustomUserClaims(user.uid, { ...user.customClaims, role: status === "approved" ? "seller" : null });
      await auth.revokeRefreshTokens(user.uid);
    }
    s.status = status;
    await Part.updateMany({ sellerId: String(s._id) }, { hidden: status !== "approved" });
  }
  if (businessName && businessName !== s.businessName) {
    s.businessName = businessName;
    await Part.updateMany({ sellerId: String(s._id) }, { sellerName: businessName });
  }
  await s.save();
  res.json(s);
});

const eligible = (sellerId: string) => ({
  status: { $in: ["paid", "done"] },
  splits: { $elemMatch: { sellerId, fulfilment: "handed_over", payout: "unpaid", confirmedAt: { $exists: true }, disputedAt: { $exists: false } } },
});

/** Owner: what each seller is owed (the customer confirmed receipt, not yet paid out) and what has been paid. */
r.get("/admin/payouts", ownerOnly, async (_req, res) => {
  const [sellers, orders] = await Promise.all([Seller.find(), Order.find({ status: { $in: ["paid", "done"] }, "splits.0": { $exists: true } })]);
  const by = new Map<string, PayoutSummary>(sellers.map((s) => [String(s._id), { sellerId: String(s._id), businessName: s.businessName ?? "", phone: s.phone ?? "", orders: 0, owed: 0, paid: 0, payoutMethod: s.payoutMethod ?? undefined, payoutNumber: s.payoutNumber || s.phone || "" }]));
  for (const o of orders) for (const sp of o.splits as unknown as Split[]) {
    const row = by.get(sp.sellerId);
    if (!row) continue;
    if (sp.payout === "paid") row.paid += sp.net;
    else if (canPayOut(o.status, sp)) { row.owed += sp.net; row.orders++; }
  }
  res.json([...by.values()].sort((a, b) => b.owed - a.owed));
});

// Owner: record that a seller was paid everything owed. Each split flips to "paid" in one conditional update,
// so pressing the button twice (or two owners at once) can never pay the same sale twice.
r.post("/admin/payouts/:id", ownerOnly, validateBody(payoutBody), async (req: StaffRequest, res) => {
  const sellerId = req.params.id;
  if (!(await Seller.exists({ _id: sellerId }))) return res.status(404).json({ error: "Seller not found" });
  let amount = 0;
  const orderNos: string[] = [];
  for (const o of await Order.find(eligible(sellerId))) {
    const sp = (o.splits as unknown as Split[]).find((x) => x.sellerId === sellerId && canPayOut(o.status, x));
    if (!sp) continue;
    const done = await Order.updateOne(
      { _id: o._id, ...eligible(sellerId) },
      { $set: { "splits.$[s].payout": "paid", "splits.$[s].paidOutAt": new Date() } },
      { arrayFilters: [{ "s.sellerId": sellerId, "s.fulfilment": "handed_over", "s.payout": "unpaid", "s.confirmedAt": { $exists: true }, "s.disputedAt": { $exists: false } }] },
    );
    if (done.modifiedCount === 1) { amount += sp.net; orderNos.push(o.orderNo ?? ""); }
  }
  if (!orderNos.length) return res.status(409).json({ error: "Nothing to pay out" });
  await Payout.create({ sellerId, amount, orders: orderNos, reference: req.body.reference, paidBy: req.staff?.email });
  res.json({ ok: true, amount, orders: orderNos });
});

export default r;
