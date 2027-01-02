import { FormEvent, useCallback, useEffect, useState } from "react";
import { api } from "../api";
import type { BookingStatus, QueueItem } from "../../../shared/types";
import { GARAGE_SERVICES, VEHICLE_TYPES, needsVehicle } from "../../../shared/garage";
import { services, icon } from "./garageServices";
import { association, membersStatement } from "../data/association";


const statusLabel: Record<string, { text: string; cls: string }> = {
  pending: { text: "Waiting", cls: "wait" },
  confirmed: { text: "Confirmed", cls: "conf" },
  in_progress: { text: "In progress", cls: "prog" },
};
const labelFor = (s: BookingStatus) => statusLabel[s] ?? { text: s === "done" ? "Done" : "Cancelled", cls: "wait" };
const ID_KEY = "gd-car-id";

const makes = ["Toyota", "Nissan", "Honda", "Mitsubishi", "Suzuki", "Subaru", "Kia", "Neta", "Other"];
const thisYear = new Date().getFullYear();
const years = Array.from({ length: thisYear - 1999 }, (_, i) => thisYear - i);

type Form = { customerName: string; phone: string; make: string; model: string; year: string; chassisNo: string; service: string; vehicleType: string; issue: string; date: string; time: string };
const empty: Form = { customerName: "", phone: "", make: "", model: "", year: "", chassisNo: "", service: "", vehicleType: "", issue: "", date: "", time: "" };

export default function Garage() {
  const [form, setForm] = useState<Form>(empty);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [result, setResult] = useState<{ carId: string; position: number } | null>(null);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [myId, setMyId] = useState<string>(() => { try { return localStorage.getItem(ID_KEY) ?? ""; } catch { return ""; } });
  const [trackId, setTrackId] = useState("");
  const [tracked, setTracked] = useState<QueueItem | "none" | null>(null);

  const loadQueue = useCallback(() => {
    api<QueueItem[]>("/queue").then(setQueue).catch(() => setQueue([]));
  }, []);
  useEffect(() => { loadQueue(); }, [loadQueue]);
  const set = (k: keyof Form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const body = { ...form, year: form.year ? Number(form.year) : undefined, ...(needsVehicle(form.service) ? {} : { vehicleType: "", make: "", model: "", year: undefined, chassisNo: "" }) };
      const res = await api<{ carId: string; position: number }>("/bookings", { method: "POST", body: JSON.stringify(body) });
      setResult(res);
      setMyId(res.carId);
      try { localStorage.setItem(ID_KEY, res.carId); } catch { /* storage unavailable */ }
      setForm(empty);
      setStatus("done");
      loadQueue();
    } catch {
      setStatus("error");
    }
  };

  const track = async (e: FormEvent) => {
    e.preventDefault();
    try { setTracked(await api<QueueItem>(`/track/${encodeURIComponent(trackId.trim())}`)); } catch { setTracked("none"); }
  };

  return (
    <main className="container">
      <section className="garage-hero">
        <div>
          <p className="eyebrow">EV &amp; hybrid garage</p>
          <h1>Repair and maintenance for electric and hybrid cars.</h1>
          <p>Book a time for your car. We use the right parts from our shop, or order them from China for you. {membersStatement}</p>
          <a href="#book" className="btn btn-primary">Book a service</a>
        </div>
        <img className="ph" src="/garage/garage.jpg" alt="Electric cars in the workshop" style={{ objectFit: "cover", padding: 0, width: "100%" }} />
      </section>

      <section className="section">
        <div className="title"><h2>Our services</h2><div /></div>
        <div className="grid3">
          {services.map((s) => (
            <div className="service" key={s.name}>
              <svg {...icon} aria-hidden="true">{s.svg}</svg>
              <b>{s.name}</b>
              <span>{s.text}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="book" className="book">
        <div className="book-info">
          <h2>Book a service</h2>
          <p>Choose a service and the time that suits you. We confirm by SMS or WhatsApp. Prices are quoted after inspection.</p>
          <p style={{ lineHeight: 1.9, color: "var(--ink)", fontSize: 16 }}>
            <b>Opening hours</b><br />{association.openingHours}<br /><br /><b>Location</b><br />{association.address}
          </p>
        </div>
        <form className="form-card" onSubmit={submit}>
          <label className="field">Full name<input required value={form.customerName} onChange={set("customerName")} /></label>
          <label className="field">Phone / WhatsApp<input required type="tel" value={form.phone} onChange={set("phone")} /></label>
          <label className="field">Service
            <select required value={form.service} onChange={set("service")}>
              <option value="">Select a service</option>{GARAGE_SERVICES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          {(!form.service || needsVehicle(form.service)) && (<>
            <label className="field">Vehicle type
              <select required value={form.vehicleType} onChange={set("vehicleType")}><option value="">Select</option>{VEHICLE_TYPES.map((v) => <option key={v}>{v}</option>)}</select>
            </label>
            <div className="fields3">
              <label className="field">Make
                <select value={form.make} onChange={set("make")}><option value="">Select</option>{makes.map((m) => <option key={m}>{m}</option>)}</select>
              </label>
              <label className="field">Model<input value={form.model} onChange={set("model")} placeholder="e.g. Prius" /></label>
              <label className="field">Year
                <select value={form.year} onChange={set("year")}><option value="">Select</option>{years.map((y) => <option key={y}>{y}</option>)}</select>
              </label>
            </div>
            <label className="field">Chassis number (optional)<input value={form.chassisNo} onChange={set("chassisNo")} /></label>
          </>)}
          <label className="field">Describe the issue or what you need<textarea rows={3} value={form.issue} onChange={set("issue")} /></label>
          <div className="fields3">
            <label className="field">Preferred date<input type="date" min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={set("date")} /></label>
            <label className="field">Preferred time<input type="time" value={form.time} onChange={set("time")} /></label>
          </div>
                    <button className="btn btn-primary" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending..." : "Request booking"}
          </button>
          {status === "done" && result && (
            <div className="msg-ok" role="status">
              Booking received. Your Car ID:
              <span className="carid">{result.carId}</span>
              Position in the waiting list: {result.position}. Keep this ID. We confirm by SMS or WhatsApp.
            </div>
          )}
          {status === "error" && <p className="msg-err" role="alert">Something went wrong. Please try again.</p>}
        </form>
      </section>

      <section id="queue" className="section">
        <div className="title"><h2>Cars in the garage</h2><div /></div>
        <form className="track" onSubmit={track}>
          <label><span style={{ position: "absolute", left: -9999 }}>Car ID</span>
            <input placeholder="Car ID, e.g. GA-0001" value={trackId} onChange={(e) => setTrackId(e.target.value)} />
          </label>
          <button className="btn btn-light" type="submit">Check</button>
        </form>
        {tracked === "none" && <p className="msg-err" role="alert">Car ID not found.</p>}
        {tracked && tracked !== "none" && (
          <p className="msg-ok" role="status">
            {tracked.valid === false
              ? `${tracked.carId} is no longer valid. The repair is complete or the booking is closed.`
              : `${tracked.carId}: ${labelFor(tracked.status).text}${tracked.position ? ` · position ${tracked.position} in the waiting list` : ""}`}
          </p>
        )}
        <div className="qwrap">
          <table className="qtable">
            <thead><tr><th>#</th><th>Car ID</th><th>Car</th><th>Service</th><th>Status</th></tr></thead>
            <tbody>
              {queue.length === 0 && <tr><td colSpan={5} className="empty">No cars waiting right now.</td></tr>}
              {queue.map((q) => (
                <tr key={q.carId} className={q.carId === myId ? "me" : ""}>
                  <td>{q.position}</td>
                  <td><b>{q.carId}</b>{q.carId === myId ? " (your car)" : ""}</td>
                  <td>{[q.make, q.model, q.year].filter(Boolean).join(" ")}</td>
                  <td>{q.service}</td>
                  <td><span className={`badge ${labelFor(q.status).cls}`}>{labelFor(q.status).text}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
