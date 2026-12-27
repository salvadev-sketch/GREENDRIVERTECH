import { useCallback, useEffect, useState } from "react";
import { AdminCtx } from "../../components/AdminGate";
import { api, ApiError } from "../../api";
import type { Fulfilment } from "../../../../shared/types";
import { SPLIT_STATE_LABEL, type SplitState } from "../../../../shared/orderState";
import { rwf } from "../../format";

interface SellerOrder {
  _id: string; orderNo: string; status: "pending" | "paid" | "done" | "cancelled"; createdAt?: string;
  items: { name: string; qty: number; price: number }[];
  split?: { gross: number; commissionPercent: number; commission: number; net: number; fulfilment: Fulfilment; payout: "unpaid" | "paid"; state: SplitState };
  customer?: { name: string; phone: string; delivery: "pickup" | "delivery"; address?: string };
}
interface Earnings { waiting: number; awaitingConfirmation: number; owed: number; paidOut: number; sales: number; commission: number; net: number }

const step: Record<Fulfilment, string> = { pending: "To prepare", ready: "Ready", handed_over: "Handed over" };

export default function SellerOrders({ admin }: { admin: AdminCtx }) {
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [earn, setEarn] = useState<Earnings | null>(null);

  const load = useCallback(() => {
    api<SellerOrder[]>("/seller/orders", { headers: admin.headers }).then(setOrders).catch(() => setOrders([]));
    api<Earnings>("/seller/earnings", { headers: admin.headers }).then(setEarn).catch(() => setEarn(null));
  }, [admin]);
  useEffect(() => { load(); }, [load]);

  const mark = async (o: SellerOrder, fulfilment: "ready" | "handed_over") => {
    try { await api(`/seller/orders/${o._id}`, { method: "PATCH", headers: admin.headers, body: JSON.stringify({ fulfilment }) }); }
    catch (e) { window.alert(e instanceof ApiError ? e.message : "Could not update the order."); }
    load();
  };

  return (
    <>
      {earn && (
        <>
        <div className="dash-cards" style={{ marginBottom: 16 }}>
          <div className="dash-card"><h2>{rwf(earn.sales)}</h2><p>Sales on paid orders (gross)</p></div>
          <div className="dash-card"><h2>{rwf(earn.commission)}</h2><p>Our commission</p></div>
          <div className="dash-card"><h2>{rwf(earn.net)}</h2><p>Your earnings (net)</p></div>
        </div>
        <div className="dash-cards" style={{ marginBottom: 24 }}>
          <div className="dash-card"><h2>{rwf(earn.owed)}</h2><p>Waiting for our payout (customer confirmed)</p></div>
          <div className="dash-card"><h2>{rwf(earn.awaitingConfirmation)}</h2><p>Handed over, waiting for the customer to confirm</p></div>
          <div className="dash-card"><h2>{rwf(earn.waiting)}</h2><p>Paid by customers, not handed over yet</p></div>
          <div className="dash-card"><h2>{rwf(earn.paidOut)}</h2><p>Already paid to you</p></div>
        </div>
        </>
      )}
      <div className="qwrap">
        <table className="qtable" style={{ minWidth: 860 }}>
          <thead><tr><th>Order</th><th>Your items</th><th>Customer</th><th>You earn</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {orders.length === 0 && <tr><td colSpan={6} className="empty">No orders for your parts yet.</td></tr>}
            {orders.map((o) => {
              const paid = o.status === "paid" || o.status === "done";
              const f = o.split?.fulfilment ?? "pending";
              return (
                <tr key={o._id}>
                  <td><b>{o.orderNo}</b></td>
                  <td>{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</td>
                  <td>{o.customer ? <>{o.customer.name}<br /><span className="muted">{o.customer.phone}</span><br /><span className="muted">{o.customer.delivery === "delivery" ? `Deliver: ${o.customer.address ?? ""}` : "Pick up"}</span></> : <span className="muted">Shown after payment</span>}</td>
                  <td>{o.split ? <>{rwf(o.split.net)}<br /><span className="muted" style={{ fontSize: 12 }}>{rwf(o.split.gross)} − {o.split.commissionPercent}% commission</span></> : "—"}</td>
                  <td><span className={`badge ${o.split?.state === "paid_out" || o.split?.state === "customer_confirmed" ? "stock" : o.split?.state === "handed_over" || o.split?.state === "paid" ? "conf" : "wait"}`}>{o.split ? SPLIT_STATE_LABEL[o.split.state] : "—"}</span></td>
                  <td>
                    {paid && f === "pending" && <button className="btn btn-outline btn-sm" onClick={() => mark(o, "ready")}>Mark ready</button>}
                    {paid && f !== "handed_over" && <button className="btn btn-primary btn-sm" style={{ marginLeft: 8 }} onClick={() => mark(o, "handed_over")}>Handed over</button>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
