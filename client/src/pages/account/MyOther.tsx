import { FormEvent, useCallback, useEffect, useState } from "react";
import { ApiError } from "../../api";
import type { ChinaStatus, MyBooking } from "../../../../shared/types";
import { usd } from "../../format";

type Call = <T>(path: string, init?: RequestInit) => Promise<T>;
interface MyChina { requestNo: string; status: ChinaStatus; partNo?: string; vehicle?: string; quote?: number; deposit?: number }
const chinaText: Record<ChinaStatus, string> = { requested: "Requested", quoted: "Quote ready", ordered: "Ordered", shipped: "Shipped", arrived: "Arrived", ready: "Ready for pick-up" };

export function MyChina({ call }: { call: Call }) {
  const [list, setList] = useState<MyChina[] | null>(null);
  useEffect(() => { call<MyChina[]>("/me/china-requests").then(setList).catch(() => setList([])); }, [call]);
  if (!list) return <p className="empty">Loading...</p>;
  if (list.length === 0) return <p className="empty">No China requests in your account yet.</p>;
  return <>{list.map((c) => (
    <div className="card-gray" key={c.requestNo} style={{ marginBottom: 16 }}>
      <b style={{ fontSize: 20 }}>{c.requestNo}</b>
      <span className="muted">{[c.partNo, c.vehicle].filter(Boolean).join(" · ")}</span>
      <span className="badge conf" style={{ alignSelf: "flex-start" }}>{chinaText[c.status]}</span>
      {c.quote !== undefined && c.quote > 0 && <span>Quote {usd(c.quote)}{c.deposit ? ` · deposit to pay now ${usd(c.deposit)}` : ""}</span>}
    </div>
  ))}</>;
}

export function MyCars({ call }: { call: Call }) {
  const [list, setList] = useState<MyBooking[] | null>(null);
  useEffect(() => { call<MyBooking[]>("/me/bookings").then(setList).catch(() => setList([])); }, [call]);
  if (!list) return <p className="empty">Loading...</p>;
  if (list.length === 0) return <p className="empty">No garage bookings in your account yet.</p>;
  return <>{list.map((b) => (
    <div className="card-gray" key={b.carId} style={{ marginBottom: 16 }}>
      <b style={{ fontSize: 20 }}>Car ID {b.carId}</b>
      <span className="muted">{[b.make, b.model, b.year].filter(Boolean).join(" ")} · {b.service}</span>
      {b.valid && b.position !== null
        ? <span>Place in the waiting list: <b>{b.position}</b> · {b.status.replace("_", " ")}</span>
        : <span className="muted">Closed ({b.status}). This Car ID is no longer valid.</span>}
    </div>
  ))}</>;
}

/** Link something ordered or booked as a guest to this account, using its number and the phone used. */
export function Claim({ call }: { call: Call }) {
  const [f, setF] = useState({ kind: "order", number: "", phone: "" });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));
  const submit = useCallback(async (e: FormEvent) => {
    e.preventDefault(); setMsg(null);
    try { await call("/me/claim", { method: "POST", body: JSON.stringify(f) }); setMsg({ ok: true, text: "Linked. You will now see it in your account." }); setF({ ...f, number: "" }); }
    catch (err) { setMsg({ ok: false, text: err instanceof ApiError ? err.message : "Could not link it." }); }
  }, [call, f]);
  return (
    <form className="card-gray" onSubmit={submit} style={{ maxWidth: 480 }}>
      <p style={{ margin: 0 }}>Ordered or booked before you signed in? Link it to this account.</p>
      <label className="field">What is it?
        <select value={f.kind} onChange={set("kind")}><option value="order">Order (e.g. OR-0001)</option><option value="china">China request</option><option value="car">Car ID (garage booking)</option></select>
      </label>
      <label className="field">Number<input required value={f.number} onChange={set("number")} /></label>
      <label className="field">Phone number used<input required type="tel" value={f.phone} onChange={set("phone")} /></label>
      <button className="btn btn-primary" type="submit">Link to my account</button>
      {msg && <p className={msg.ok ? "msg-ok" : "msg-err"} role="status" style={{ margin: 0 }}>{msg.text}</p>}
    </form>
  );
}
