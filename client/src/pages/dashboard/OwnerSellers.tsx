import { useCallback, useEffect, useState } from "react";
import { AdminCtx } from "../../components/AdminGate";
import { api, ApiError } from "../../api";
import type { Seller, SellerStatus } from "../../../../shared/types";

const label: Record<SellerStatus, string> = { pending: "Waiting for approval", approved: "Approved", suspended: "Suspended" };

function Row({ s, admin, reload }: { s: Seller; admin: AdminCtx; reload: () => void }) {
  const [rate, setRate] = useState(s.commissionPercent === undefined ? "" : String(s.commissionPercent));
  const patch = async (body: object) => {
    try { await api(`/admin/sellers/${s._id}`, { method: "PATCH", headers: admin.headers, body: JSON.stringify(body) }); }
    catch (e) { window.alert(e instanceof ApiError ? e.message : "Could not update the seller."); }
    reload();
  };
  const saveRate = () => patch({ commissionPercent: rate === "" ? null : Number(rate) });
  return (
    <tr>
      <td><b>{s.businessName}</b><br /><span className="muted">{s.email}</span><br /><span className="muted">{s.phone}</span></td>
      <td><span className={`badge ${s.status === "approved" ? "stock" : "wait"}`}>{label[s.status]}</span></td>
      <td>
        <div className="actions">
          <input className="mini" type="number" min="0" max="100" value={rate} placeholder="default" onChange={(e) => setRate(e.target.value)} aria-label={`Commission for ${s.businessName}`} />
          <button className="btn btn-outline btn-sm" onClick={saveRate}>Save %</button>
        </div>
        <span className="muted" style={{ fontSize: 12 }}>Empty = standard rate. Applies to new orders only.</span>
      </td>
      <td>
        {s.status !== "approved" && <button className="btn btn-primary btn-sm" onClick={() => patch({ status: "approved" })}>{s.status === "pending" ? "Approve" : "Restore"}</button>}
        {s.status === "approved" && <button className="btn btn-outline btn-sm" onClick={() => window.confirm(`Suspend ${s.businessName}? Their parts are hidden from the shop.`) && patch({ status: "suspended" })}>Suspend</button>}
      </td>
    </tr>
  );
}

export default function OwnerSellers({ admin }: { admin: AdminCtx }) {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const load = useCallback(() => { api<Seller[]>("/admin/sellers", { headers: admin.headers }).then(setSellers).catch(() => setSellers([])); }, [admin]);
  useEffect(() => { load(); }, [load]);
  return (
    <div className="qwrap">
      <table className="qtable" style={{ minWidth: 760 }}>
        <thead><tr><th>Seller</th><th>Status</th><th>Commission %</th><th>Action</th></tr></thead>
        <tbody>
          {sellers.length === 0 && <tr><td colSpan={4} className="empty">No sellers yet. They apply at /sell.</td></tr>}
          {sellers.map((s) => <Row key={s._id} s={s} admin={admin} reload={load} />)}
        </tbody>
      </table>
    </div>
  );
}
