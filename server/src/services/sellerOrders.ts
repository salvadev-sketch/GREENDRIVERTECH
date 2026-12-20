import type { Split } from "../../../shared/types.js";

interface OrderDoc {
  _id: unknown; orderNo?: string | null; status?: string | null; createdAt?: Date | null;
  customerName?: string | null; phone?: string | null; delivery?: string | null; address?: string | null;
  items: { partId?: string | null; name?: string | null; qty?: number | null; price?: number | null; sellerId?: string | null }[];
  splits: { toObject?: () => Split; sellerId?: string | null }[];
}

const splitOf = (o: OrderDoc, sellerId: string): Split | undefined =>
  o.splits.find((s) => s.sellerId === sellerId) as unknown as Split | undefined;

/** One order as a seller sees it: only their own items and money. */
export function sellerOrderView(o: OrderDoc, sellerId: string) {
  const paid = o.status === "paid" || o.status === "done";
  const split = splitOf(o, sellerId);
  return {
    _id: String(o._id), orderNo: o.orderNo, status: o.status, createdAt: o.createdAt,
    items: o.items.filter((i) => i.sellerId === sellerId).map((i) => ({ partId: i.partId, name: i.name, qty: i.qty, price: i.price })),
    split: split && { gross: split.gross, commissionPercent: split.commissionPercent, commission: split.commission, net: split.net, fulfilment: split.fulfilment, payout: split.payout },
    // Name, phone and address are only needed to hand the part over, so they are shown only after payment.
    customer: paid ? { name: o.customerName, phone: o.phone, delivery: o.delivery, address: o.address } : undefined,
  };
}

/** `waiting` is paid but not handed over yet; `owed` is handed over and waiting for the company's payout. */
export function sellerEarnings(orders: OrderDoc[], sellerId: string) {
  const t = { waiting: 0, owed: 0, paidOut: 0, sales: 0 };
  for (const o of orders) {
    const s = splitOf(o, sellerId);
    if (!s) continue;
    t.sales += s.gross;
    if (s.payout === "paid") t.paidOut += s.net;
    else if (s.fulfilment === "handed_over") t.owed += s.net;
    else t.waiting += s.net;
  }
  return t;
}
