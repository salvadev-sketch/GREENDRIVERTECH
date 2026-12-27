import { FormEvent, useEffect, useState } from "react";
import { AdminCtx } from "../../components/AdminGate";
import { api, ApiError } from "../../api";
import { SELLER_STATUS_TEXT } from "./sellerText";

interface Me { businessName: string; status: string; phone: string; commissionPercent: number; payoutMethod?: "mtn_momo" | "airtel_money"; payoutNumber?: string }

/** The seller's profile: the commission that applies to them and where the company sends their money. */
export default function SellerPayout({ admin }: { admin: AdminCtx }) {
  const [me, setMe] = useState<Me | null>(null);
  const [f, setF] = useState({ payoutMethod: "mtn_momo", payoutNumber: "" });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    api<Me>("/seller/me", { headers: admin.headers }).then((m) => { setMe(m); setF({ payoutMethod: m.payoutMethod ?? "mtn_momo", payoutNumber: m.payoutNumber ?? "" }); }).catch(() => admin.signOut());
  }, [admin]);

  const save = async (e: FormEvent) => {
    e.preventDefault(); setMsg(null);
    try { await api("/seller/payout", { method: "PATCH", headers: admin.headers, body: JSON.stringify(f) }); setMsg({ ok: true, text: "Saved. We use this number for your next payout." }); }
    catch (err) { setMsg({ ok: false, text: err instanceof ApiError ? err.message : "Could not save." }); }
  };

  if (!me) return <p className="empty">Loading...</p>;
  return (
    <div style={{ maxWidth: 520, display: "flex", flexDirection: "column", gap: 20 }}>
      <div className="card-gray">
        <b>{me.businessName}</b>
        <span className={me.status === "approved" ? "msg-ok" : "msg-err"}>{SELLER_STATUS_TEXT[me.status] ?? me.status}</span>
        <span className="muted">Our commission on your sales: <b>{me.commissionPercent}%</b>. You are paid the sale minus this commission, after the customer confirms the order.</span>
      </div>
      <form className="card-gray" onSubmit={save}>
        <h2 style={{ margin: 0, fontSize: 22 }}>Where we pay you</h2>
        <label className="field">Pay me by
          <select value={f.payoutMethod} onChange={(e) => setF({ ...f, payoutMethod: e.target.value })}><option value="mtn_momo">MTN MoMo</option><option value="airtel_money">Airtel Money</option></select>
        </label>
        <label className="field">MoMo or Airtel Money number<input type="tel" required value={f.payoutNumber} onChange={(e) => setF({ ...f, payoutNumber: e.target.value })} /></label>
        <button className="btn btn-primary" type="submit">Save</button>
        {msg && <p className={msg.ok ? "msg-ok" : "msg-err"} role="status" style={{ margin: 0 }}>{msg.text}</p>}
      </form>
    </div>
  );
}
