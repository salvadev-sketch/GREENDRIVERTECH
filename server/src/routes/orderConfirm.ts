import { Router } from "express";
import { Order } from "../models/index.js";
import { shopConfig } from "../config.js";
import { ownerOnly, shopAdmin } from "../middleware/admin.js";
import { checkId, validateBody } from "../middleware/validate.js";
import { confirmBody, disputeBody } from "../schemas.js";
import { toE164 } from "../services/phone.js";
import { autoConfirmAll, confirmOrder, reportProblem } from "../services/orderConfirm.js";
import { canCustomerConfirm, type SplitLike } from "../../../shared/orderState.js";

const r = Router();
r.param("id", checkId);

/** The customer proves it is their order with the phone number used when ordering. */
async function ownOrder(orderNo: string, phone: string) {
  const o = await Order.findOne({ orderNo: orderNo.trim().toUpperCase() });
  const given = toE164(phone), real = toE164(o?.phone ?? "");
  return o && given && real && given === real ? o : null;
}

// Customer: "I received my order". Needs the order number and the phone number used for the order.
r.post("/orders/track/:orderNo/confirm", validateBody(confirmBody), async (req, res) => {
  const o = await ownOrder(req.params.orderNo, req.body.phone);
  if (!o) return res.status(404).json({ error: "Order not found for this phone number" });
  if (!(await confirmOrder(o._id, "customer"))) return res.status(409).json({ error: "There is nothing to confirm yet, or it is already confirmed" });
  res.json({ ok: true });
});

// Customer: report a problem instead of confirming. Only when the owner has switched this on.
r.post("/orders/track/:orderNo/problem", validateBody(disputeBody), async (req, res) => {
  if (!shopConfig().disputesEnabled) return res.status(404).json({ error: "Not available" });
  const o = await ownOrder(req.params.orderNo, req.body.phone);
  if (!o) return res.status(404).json({ error: "Order not found for this phone number" });
  if (!(await reportProblem(o._id, req.body.note))) return res.status(409).json({ error: "There is nothing to report on yet, or it is already confirmed" });
  res.json({ ok: true });
});

// Staff: confirm receipt for the customer (for example by phone), which also closes a reported problem.
r.post("/orders/:id/confirm", shopAdmin, async (req, res) => {
  if (!(await confirmOrder(req.params.id, "staff"))) return res.status(409).json({ error: "Nothing to confirm on this order" });
  res.json({ ok: true });
});

// Owner: run the auto-confirm now (it also runs every hour when AUTO_CONFIRM_DAYS is set).
r.post("/admin/orders/auto-confirm", ownerOnly, async (_req, res) => res.json({ confirmed: await autoConfirmAll(shopConfig().autoConfirmDays) }));

export const canConfirmNow = (status: string | null | undefined, splits: SplitLike[]) => splits.some((s) => canCustomerConfirm(status, s));
export default r;
