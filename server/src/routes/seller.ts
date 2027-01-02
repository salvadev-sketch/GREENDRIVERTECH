import { Router } from "express";
import { Order, Part, Seller } from "../models/index.js";
import { checkId, validateBody } from "../middleware/validate.js";
import { SellerRequest, SignedInRequest, sellerOnly, signedIn } from "../middleware/seller.js";
import { partFields, removePart, toPart, updatePart } from "../services/partEdit.js";
import { fulfilPatch, payoutPatch, sellerApply, sellerPartCreate, sellerPartPatch } from "../schemas.js";
import { sellerEarnings, sellerOrderView } from "../services/sellerOrders.js";
import { signPartUpload } from "../services/cloudinary.js";
import { shopConfig } from "../config.js";

const r = Router();
r.param("id", checkId);

// ---- Becoming a seller: any signed-in person applies, the owner approves.
r.post("/sellers/apply", signedIn, validateBody(sellerApply), async (req: SignedInRequest, res) => {
  const { uid, email } = req.user!;
  if (await Seller.exists({ uid })) return res.status(409).json({ error: "You have already applied" });
  const { businessName, phone, payoutMethod, payoutNumber } = req.body;
  const s = await Seller.create({ uid, email, businessName, phone, payoutMethod, payoutNumber, status: "pending" }); // the owner still has to approve
  res.status(201).json({ status: s.status });
});

r.get("/sellers/me", signedIn, async (req: SignedInRequest, res) => {
  const s = await Seller.findOne({ uid: req.user!.uid });
  if (!s) return res.status(404).json({ error: "Not a seller" });
  res.json({ businessName: s.businessName, status: s.status });
});

// ---- The seller's own profile: status and where their money is sent.
r.post("/seller/uploads/sign", sellerOnly, (_req, res) => {
  const signed = signPartUpload();
  return signed ? res.json(signed) : res.status(503).json({ error: "Image uploads are not configured" });
});

r.get("/seller/me", sellerOnly, async (req: SellerRequest, res) => {
  const s = await Seller.findById(req.seller!.id);
  res.json({ businessName: s?.businessName, status: s?.status, phone: s?.phone, payoutMethod: s?.payoutMethod, payoutNumber: s?.payoutNumber || s?.phone });
});

r.patch("/seller/payout", sellerOnly, validateBody(payoutPatch), async (req: SellerRequest, res) => {
  await Seller.updateOne({ _id: req.seller!.id }, { payoutMethod: req.body.payoutMethod, payoutNumber: req.body.payoutNumber });
  res.json({ ok: true });
});

// ---- A seller's own parts. Every query is limited to sellerId, so one seller can never touch another's.
r.get("/seller/parts", sellerOnly, async (req: SellerRequest, res) =>
  res.json((await Part.find({ sellerId: req.seller!.id }).sort({ createdAt: -1 })).map(toPart)));

r.post("/seller/parts", sellerOnly, validateBody(sellerPartCreate), async (req: SellerRequest, res) => {
  const { id, name } = req.seller!;
  const p = await Part.create({ ...partFields(req.body), source: "shop", sellerId: id, sellerName: name });
  res.status(201).json(toPart(p));
});

r.patch("/seller/parts/:id", sellerOnly, validateBody(sellerPartPatch), async (req: SellerRequest, res) => {
  const p = await updatePart({ _id: req.params.id, sellerId: req.seller!.id }, req.body);
  if (!p) return res.status(404).json({ error: "Part not found" });
  res.json(toPart(p));
});

r.delete("/seller/parts/:id", sellerOnly, async (req: SellerRequest, res) => {
  await removePart({ _id: req.params.id, sellerId: req.seller!.id });
  res.json({ ok: true });
});

// ---- Orders that include this seller's parts. Customer details are shown only once the company has the payment.
r.get("/seller/orders", sellerOnly, async (req: SellerRequest, res) => {
  const id = req.seller!.id;
  const orders = await Order.find({ "splits.sellerId": id, status: { $ne: "cancelled" } }).sort({ createdAt: -1 }).limit(200);
  res.json(orders.map((o) => sellerOrderView(o, id, shopConfig().sellersSeeCustomer)));
});

// ready -> handed_over, never backwards, and only after the payment is confirmed.
r.patch("/seller/orders/:id", sellerOnly, validateBody(fulfilPatch), async (req: SellerRequest, res) => {
  const id = req.seller!.id;
  const from = req.body.fulfilment === "ready" ? ["pending"] : ["pending", "ready"];
  const done = await Order.updateOne(
    { _id: req.params.id, status: { $in: ["paid", "done"] }, splits: { $elemMatch: { sellerId: id, fulfilment: { $in: from } } } },
    { $set: { "splits.$[s].fulfilment": req.body.fulfilment, ...(req.body.fulfilment === "handed_over" ? { "splits.$[s].handedOverAt": new Date() } : {}) } },
    { arrayFilters: [{ "s.sellerId": id, "s.fulfilment": { $in: from } }] },
  );
  if (done.modifiedCount !== 1) return res.status(409).json({ error: "This order is not paid yet, or already at that step" });
  res.json({ ok: true });
});

r.get("/seller/earnings", sellerOnly, async (req: SellerRequest, res) => {
  const id = req.seller!.id;
  res.json(sellerEarnings(await Order.find({ "splits.sellerId": id, status: { $in: ["paid", "done"] } }), id));
});

export default r;
