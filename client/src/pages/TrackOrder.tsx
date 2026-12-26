import { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api, ApiError } from "../api";
import type { OrderTrack } from "../../../shared/types";
import { dueNowText } from "../format";
import { PAYMENT_LABEL } from "../../../shared/payments";

const flow = [
  { id: "pending", text: "Order received, awaiting payment confirmation" },
  { id: "paid", text: "Payment confirmed, we are preparing your order" },
  { id: "done", text: "Completed" },
];

/** Customers follow an order with the number they were given. No personal data is shown. */
export default function TrackOrder() {
  const [params] = useSearchParams();
  const [no, setNo] = useState(params.get("no") ?? "");
  const [found, setFound] = useState<OrderTrack | "none" | null>(null);

  const check = async (value: string) => {
    if (!value.trim()) return;
    try { setFound(await api<OrderTrack>(`/orders/track/${encodeURIComponent(value.trim())}`)); } catch { setFound("none"); }
  };
  useEffect(() => { if (params.get("no")) void check(params.get("no") as string); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const submit = (e: FormEvent) => { e.preventDefault(); void check(no); };
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [note, setNote] = useState("");
  const [problem, setProblem] = useState(false);
  // "I received my order" (or "There is a problem"): the phone number used for the order proves it is theirs.
  const act = async (what: "confirm" | "problem") => {
    if (!found || found === "none") return;
    setMsg("");
    try {
      await api(`/orders/track/${encodeURIComponent(found.orderNo)}/${what}`, { method: "POST", body: JSON.stringify(what === "confirm" ? { phone } : { phone, note }) });
      setMsg(what === "confirm" ? "Thank you. Your order is confirmed." : "Thank you. We received your report and will contact you.");
      setProblem(false);
      await check(found.orderNo);
    } catch (e) { setMsg(e instanceof ApiError ? e.message : "Something went wrong. Please try again."); }
  };
  const idx = found && found !== "none" ? flow.findIndex((s) => s.id === found.status) : -1;

  return (
    <main className="container" style={{ paddingBottom: 96, maxWidth: 640 }}>
      <p className="crumb">Home / Track order</p>
      <h1 style={{ margin: "0 0 24px", fontSize: 40 }}>Track your order</h1>
      <form className="track" onSubmit={submit}>
        <label><span style={{ position: "absolute", left: -9999 }}>Order number</span>
          <input placeholder="Order number, e.g. OR-0001" value={no} onChange={(e) => setNo(e.target.value)} />
        </label>
        <button className="btn btn-light" type="submit">Check</button>
      </form>
      {found === "none" && <p className="msg-err" role="alert">Order number not found.</p>}
      {found && found !== "none" && (
        <div className="card-gray">
          <b style={{ fontSize: 20 }}>{found.orderNo}</b>
          <span className="muted">Total due now {dueNowText({ dueNowRwf: found.total, dueNowUsd: found.depositUsd ?? 0 })} · {PAYMENT_LABEL[found.payment]} · {found.delivery === "delivery" ? "Delivery" : "Pick up"}</span>
          {found.status === "cancelled"
            ? <p className="msg-err" style={{ margin: 0 }}>This order was cancelled. Contact us if you think this is a mistake.</p>
            : <ol className="steps">{flow.map((s, i) => <li key={s.id} className={i < idx ? "done" : i === idx ? "now" : ""}>{s.text}</li>)}</ol>}
          {found.confirmed && <p style={{ margin: 0 }}><b>You confirmed that you received this order.</b></p>}
          {found.problemReported && <p className="msg-err" style={{ margin: 0 }}>You reported a problem. We will contact you.</p>}
          {found.canConfirm && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <b>Did you receive your order?</b>
              <label className="field">Phone number used for this order
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
              </label>
              {problem && <label className="field">What is the problem?<textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} /></label>}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {!problem && <button className="btn btn-primary" type="button" disabled={!phone.trim()} onClick={() => act("confirm")}>I received my order</button>}
                {found.canReportProblem && !problem && <button className="btn btn-light" type="button" onClick={() => setProblem(true)}>There is a problem</button>}
                {problem && <button className="btn btn-primary" type="button" disabled={!phone.trim() || note.trim().length < 3} onClick={() => act("problem")}>Send report</button>}
              </div>
              <span className="muted" style={{ fontSize: 13 }}>When you confirm, we pay the seller.</span>
            </div>
          )}
          {msg && <p role="status" style={{ margin: 0 }}>{msg}</p>}
        </div>
      )}
    </main>
  );
}
