import { Router } from "express";
import { Booking, ChinaRequest, Order } from "../models/index.js";
import { SignedInRequest, signedIn } from "../middleware/seller.js";
import { checkId, validateBody } from "../middleware/validate.js";
import { claimBody, disputeNote, referenceBody } from "../schemas.js";
import { shopConfig } from "../config.js";
import { toE164 } from "../services/phone.js";
import { activeBookings } from "../services/queue.js";
import { confirmOrder, reportProblem } from "../services/orderConfirm.js";
import { orderFlags, type SplitLike } from "../../../shared/orderState.js";

/** A signed-in customer's own account: orders, China requests and cars. Everything is filtered by the Firebase uid. */
const r = Router();
r.param("id", checkId);

const same = (a?: string | null, b?: string | null) => { const x = toE164(a ?? ""), y = toE164(b ?? ""); return !!x && x === y; };

const view = (o: InstanceType<typeof Order>) => ({
  _id: String(o._id), orderNo: o.orderNo, status: o.status, createdAt: o.createdAt, total: o.total, depositUsd: o.depositUsd ?? 0,
  delivery: o.delivery, payment: o.payment, paymentProof: o.paymentProof,
  items: o.items.map((i) => ({ name: i.name, qty: i.qty, price: i.price, source: i.source })),
  ...orderFlags(o.status, o.splits as unknown as SplitLike[], shopConfig().disputesEnabled),
});

r.get("/me/orders", signedIn, async (req: SignedInRequest, res) =>
  res.json((await Order.find({ customerUid: req.user!.uid }).sort({ createdAt: -1 }).limit(100)).map(view)));

r.get("/me/china-requests", signedIn, async (req: SignedInRequest, res) => {
  const list = await ChinaRequest.find({ customerUid: req.user!.uid }).sort({ createdAt: -1 }).limit(100);
  res.json(list.map((c) => ({ requestNo: c.requestNo, status: c.status, partNo: c.partNo, vehicle: c.vehicle, quote: c.quote, deposit: c.deposit })));
});

// My cars: Car ID, status and the place in the waiting list (null once the booking is closed).
r.get("/me/bookings", signedIn, async (req: SignedInRequest, res) => {
  const [mine, active] = await Promise.all([Booking.find({ customerUid: req.user!.uid }).sort({ createdAt: -1 }).limit(100), activeBookings()]);
  res.json(mine.map((b) => {
    const i = active.findIndex((x) => x.carId === b.carId);
    return { carId: b.carId, make: b.make, model: b.model, year: b.year, service: b.service, status: b.status, valid: b.valid !== false, position: i >= 0 ? i + 1 : null };
  }));
});

// Link something booked as a guest to this account: needs its number and the phone used for it. Never takes over another account's item.
r.post("/me/claim", signedIn, validateBody(claimBody), async (req: SignedInRequest, res) => {
  const { kind, number, phone } = req.body;
  const uid = req.user!.uid;
  const model = kind === "order" ? Order : kind === "china" ? ChinaRequest : Booking;
  const key = kind === "order" ? "orderNo" : kind === "china" ? "requestNo" : "carId";
  const doc = await (model as typeof Order).findOne({ [key]: number.trim().toUpperCase() });
  if (!doc || !same(doc.phone, phone)) return res.status(404).json({ error: "Not found for this phone number" });
  if (doc.customerUid && doc.customerUid !== uid) return res.status(409).json({ error: "This is already linked to another account" });
  doc.customerUid = uid;
  await doc.save();
  res.json({ ok: true });
});

// Pay later: give the payment method and the transaction reference for an order still awaiting payment.
r.patch("/me/orders/:id/payment", signedIn, validateBody(referenceBody), async (req: SignedInRequest, res) => {
  const done = await Order.updateOne({ _id: req.params.id, customerUid: req.user!.uid, status: "pending" }, { $set: { payment: req.body.payment, paymentProof: req.body.paymentProof } });
  if (done.matchedCount !== 1) return res.status(409).json({ error: "This order is not waiting for payment" });
  res.json({ ok: true });
});

r.post("/me/orders/:id/confirm", signedIn, async (req: SignedInRequest, res) => {
  if (!(await Order.exists({ _id: req.params.id, customerUid: req.user!.uid }))) return res.status(404).json({ error: "Order not found" });
  if (!(await confirmOrder(req.params.id, "customer"))) return res.status(409).json({ error: "There is nothing to confirm yet, or it is already confirmed" });
  res.json({ ok: true });
});

r.post("/me/orders/:id/problem", signedIn, validateBody(disputeNote), async (req: SignedInRequest, res) => {
  if (!shopConfig().disputesEnabled) return res.status(404).json({ error: "Not available" });
  if (!(await Order.exists({ _id: req.params.id, customerUid: req.user!.uid }))) return res.status(404).json({ error: "Order not found" });
  if (!(await reportProblem(req.params.id, req.body.note))) return res.status(409).json({ error: "There is nothing to report on yet, or it is already confirmed" });
  res.json({ ok: true });
});

export default r;
