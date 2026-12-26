import { useCallback, useEffect, useState } from "react";
import { ApiError } from "../../api";
import { useConfig } from "../../config";
import { CUSTOMER_STEPS, customerStage } from "../../../../shared/orderState";
import { amountToSend, PAYMENT_LABEL, PAYMENT_METHODS, paymentInstructions, type PaymentMethod } from "../../../../shared/payments";
import type { MyOrder } from "../../../../shared/types";
import { dueNowText, partPrice } from "../../format";

type Call = <T>(path: string, init?: RequestInit) => Promise<T>;

function Pay({ o, call, done }: { o: MyOrder; call: Call; done: () => void }) {
  const cfg = useConfig();
  const [method, setMethod] = useState<PaymentMethod>(o.payment ?? "mtn_momo");
  const [ref, setRef] = useState(o.paymentProof ?? "");
  const [err, setErr] = useState("");
  const save = async () => {
    setErr("");
    try { await call(`/me/orders/${o._id}/payment`, { method: "PATCH", body: JSON.stringify({ payment: method, paymentProof: ref }) }); done(); }
    catch (e) { setErr(e instanceof ApiError ? e.message : "Could not save the reference."); }
  };
  return (
    <div className="card-gray" style={{ marginTop: 12 }}>
      <p style={{ margin: 0 }}>Please send <b>{amountToSend({ dueNowRwf: o.total, dueNowUsd: o.depositUsd }, cfg.usdRwfRate)}</b>, then enter the reference from your receipt.</p>
      {PAYMENT_METHODS.map((m) => (
        <label className="radio" key={m}>
          <input type="radio" name={`p-${o._id}`} checked={method === m} onChange={() => setMethod(m)} />
          <span><b>{PAYMENT_LABEL[m]}</b><br /><span className="muted" style={{ fontSize: 14 }}>{paymentInstructions(m, cfg).join(" · ")}</span></span>
        </label>
      ))}
      <label className="field">Transaction reference<input value={ref} onChange={(e) => setRef(e.target.value)} /></label>
      <button className="btn btn-primary" type="button" disabled={ref.trim().length < 3} onClick={save}>Save reference</button>
      {err && <p className="msg-err" role="alert" style={{ margin: 0 }}>{err}</p>}
    </div>
  );
}

function Card({ o, call, reload }: { o: MyOrder; call: Call; reload: () => void }) {
  const [msg, setMsg] = useState("");
  const [problem, setProblem] = useState(false);
  const [note, setNote] = useState("");
  const stage = customerStage(o.status, o);
  const act = async (what: "confirm" | "problem") => {
    setMsg("");
    try { await call(`/me/orders/${o._id}/${what}`, { method: "POST", body: JSON.stringify(what === "problem" ? { note } : {}) }); setProblem(false); reload(); }
    catch (e) { setMsg(e instanceof ApiError ? e.message : "Something went wrong. Please try again."); }
  };
  return (
    <div className="card-gray" style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <b style={{ fontSize: 20 }}>{o.orderNo}</b>
        <span className="muted">{o.createdAt ? new Date(o.createdAt).toLocaleDateString("en-GB") : ""}</span>
      </div>
      <span className="muted">{o.items.map((i) => `${i.name} × ${i.qty} (${partPrice({ price: i.price * i.qty, source: i.source })})`).join(", ")}</span>
      <span className="muted">Due now {dueNowText({ dueNowRwf: o.total, dueNowUsd: o.depositUsd })} · {o.delivery === "delivery" ? "Delivery" : "Pick up"}{o.paymentProof ? ` · ${PAYMENT_LABEL[o.payment]} ref ${o.paymentProof}` : ""}</span>
      {stage === "cancelled"
        ? <p className="msg-err" style={{ margin: 0 }}>This order was cancelled.</p>
        : <ol className="steps">{CUSTOMER_STEPS.map((s, i) => <li key={s} className={i < stage ? "done" : i === stage ? "now" : ""}>{s}</li>)}</ol>}
      {o.status === "pending" && <Pay o={o} call={call} done={reload} />}
      {o.problemReported && <p className="msg-err" style={{ margin: 0 }}>You reported a problem. We will contact you.</p>}
      {o.canConfirm && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <b>Did you receive your order?</b>
          {problem && <label className="field">What is the problem?<textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} /></label>}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {!problem && <button className="btn btn-primary" type="button" onClick={() => act("confirm")}>I received my order</button>}
            {o.canReportProblem && !problem && <button className="btn btn-light" type="button" onClick={() => setProblem(true)}>There is a problem</button>}
            {problem && <button className="btn btn-primary" type="button" disabled={note.trim().length < 3} onClick={() => act("problem")}>Send report</button>}
          </div>
          <span className="muted" style={{ fontSize: 13 }}>When you confirm, we pay the seller.</span>
        </div>
      )}
      {msg && <p className="msg-err" role="alert" style={{ margin: 0 }}>{msg}</p>}
    </div>
  );
}

export default function MyOrders({ call }: { call: Call }) {
  const [orders, setOrders] = useState<MyOrder[] | null>(null);
  const load = useCallback(() => { call<MyOrder[]>("/me/orders").then(setOrders).catch(() => setOrders([])); }, [call]);
  useEffect(() => { load(); }, [load]);
  if (!orders) return <p className="empty">Loading...</p>;
  if (orders.length === 0) return <p className="empty">No orders in your account yet. If you ordered before signing in, link the order in the "Link an order" tab.</p>;
  return <>{orders.map((o) => <Card key={o._id} o={o} call={call} reload={load} />)}</>;
}
