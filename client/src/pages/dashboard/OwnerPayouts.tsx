import { useCallback, useEffect, useState } from "react";
import { AdminCtx } from "../../components/AdminGate";
import { api, ApiError } from "../../api";
import type { PayoutSummary } from "../../../../shared/types";
import { rwf } from "../../format";

/** Money the company owes sellers: only for orders that are paid by the customer AND handed over by the seller. */
export default function OwnerPayouts({ admin }: { admin: AdminCtx }) {
  const [rows, setRows] = useState<PayoutSummary[]>([]);
  const load = useCallback(() => { api<PayoutSummary[]>("/admin/payouts", { headers: admin.headers }).then(setRows).catch(() => setRows([])); }, [admin]);
  useEffect(() => { load(); }, [load]);

  const pay = async (r: PayoutSummary) => {
    const reference = window.prompt(`Pay ${rwf(r.owed)} to ${r.businessName}. Send it first (MTN MoMo, Airtel Money or bank), then enter the transaction reference here:`);
    if (reference === null) return;
    try { await api(`/admin/payouts/${r.sellerId}`, { method: "POST", headers: admin.headers, body: JSON.stringify({ reference }) }); }
    catch (e) { window.alert(e instanceof ApiError ? e.message : "Could not record the payout."); }
    load();
  };

  return (
    <div className="qwrap">
      <table className="qtable" style={{ minWidth: 700 }}>
        <thead><tr><th>Seller</th><th>Orders to pay</th><th>We owe</th><th>Already paid</th><th>Action</th></tr></thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={5} className="empty">No sellers yet.</td></tr>}
          {rows.map((r) => (
            <tr key={r.sellerId}>
              <td><b>{r.businessName}</b><br /><span className="muted">{r.phone}</span></td>
              <td>{r.orders}</td><td><b>{rwf(r.owed)}</b></td><td>{rwf(r.paid)}</td>
              <td>{r.owed > 0 && <button className="btn btn-primary btn-sm" onClick={() => pay(r)}>Record payout</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
