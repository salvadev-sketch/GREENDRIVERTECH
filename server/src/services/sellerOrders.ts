import { splitState } from "../../../shared/orderState.js";
import type { Split } from "../../../shared/types.js";

interface OrderDoc {
  _id: unknown; orderNo?: string | null; status?: string | null; createdAt?: Date | null;
  customerName?: string | null; phone?: string | null; delivery?: string | null; address?: string | null;
  items: { partId?: string | null; name?: string | null; qty?: number | null; price?: number | null; sellerId?: string | null }[];
  splits: { toObject?: () => Split; sellerId?: string | null }[];
}

const splitOf = (o: OrderDoc, sellerId: string): Split | undefined =>
  o.splits.find((s) => s.sellerId === sellerId) as unknown as Split | undefined;

/** One order as a seller sees it: only their own items and money. `showCustomer` is the owner's setting (SELLERS_SEE_CUSTOMER). */
export function sellerOrderView(o: OrderDoc, sellerId: string, showCustomer = true) {
  const paid = o.status === "paid" || o.status === "done";
  const split = splitOf(o, sellerId);
  return {
    _id: String(o._id), orderNo: o.orderNo, status: o.status, createdAt: o.createdAt,
    items: o.items.filter((i) => i.sellerId === sellerId).map((i) => ({ partId: i.partId, name: i.name, qty: i.qty, price: i.price })),
    split: split && { gross: split.gross, commissionPercent: split.commissionPercent, commission: split.commission, net: split.net, fulfilment: split.fulfilment, payout: split.payout, state: splitState(o.status, split) },
    // Name, phone and address are only needed to hand the part over, so they are shown only after payment.
    customer: paid && showCustomer ? { name: o.customerName, phone: o.phone, delivery: o.delivery, address: o.address } : undefined,
  };
}

/**
 * What a seller earned on paid orders, and where the money is. `waiting`: paid by the customer, not handed over. `awaitingConfirmation`: handed over,
 * the customer has not confirmed yet (or reported a problem). `owed`: confirmed, the company still has to pay.
 */
export function sellerEarnings(orders: OrderDoc[], sellerId: string) {
  // sales = gross of paid orders, commission = what the company keeps, net = sales - commission (always adds up).
  const t = { waiting: 0, awaitingConfirmation: 0, owed: 0, paidOut: 0, sales: 0, commission: 0, net: 0 };
  for (const o of orders) {
    const s = splitOf(o, sellerId);
    if (!s) continue;
    t.sales += s.gross; t.commission += s.commission; t.net += s.net;
    const st = splitState(o.status, s);
    if (st === "paid_out") t.paidOut += s.net;
    else if (st === "customer_confirmed") t.owed += s.net;
    else if (st === "handed_over" || st === "disputed") t.awaitingConfirmation += s.net;
    else if (st === "paid") t.waiting += s.net;
  }
  return t;
}
