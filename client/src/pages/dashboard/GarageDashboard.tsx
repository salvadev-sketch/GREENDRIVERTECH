import DashShell from "../../components/DashShell";
import { onLoadError } from "../../loadError";
import { useCallback, useEffect, useState } from "react";
import AdminGate, { AdminCtx } from "../../components/AdminGate";
import { api } from "../../api";
import type { Booking, BookingStatus } from "../../../../shared/types";

const next: Partial<Record<BookingStatus, { label: string; to: BookingStatus }>> = {
  pending: { label: "Confirm", to: "confirmed" },
  confirmed: { label: "Start repair", to: "in_progress" },
  in_progress: { label: "Car fixed", to: "done" },
};
const statusUi: Record<BookingStatus, { text: string; cls: string }> = {
  pending: { text: "Waiting", cls: "wait" },
  confirmed: { text: "Confirmed", cls: "conf" },
  in_progress: { text: "In progress", cls: "prog" },
  done: { text: "Done", cls: "wait" },
  cancelled: { text: "Cancelled", cls: "wait" },
};
const isActive = (b: Booking) => b.status !== "done" && b.status !== "cancelled";

function Bookings({ admin }: { admin: AdminCtx }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tab, setTab] = useState<"waiting" | "repair" | "closed">("waiting");

  const load = useCallback(() => {
    api<Booking[]>("/bookings", { headers: admin.headers }).then(setBookings).catch((e) => onLoadError(e, admin.signOut));
  }, [admin]);
  useEffect(() => { load(); }, [load]);

  const setStatus = async (b: Booking, status: BookingStatus) => {
    if (status === "done" && !window.confirm(`Mark ${b.carId} as fixed? The Car ID will be invalidated and the car removed from the waiting list.`)) return;
    if (status === "cancelled" && !window.confirm(`Cancel ${b.carId}? The Car ID will be invalidated.`)) return;
    await api(`/bookings/${b._id}`, { method: "PATCH", headers: admin.headers, body: JSON.stringify({ status }) });
    load();
  };

  // Waiting list: oldest booking first, so the top car is next. Closed list: newest first.
  const list = tab === "closed" ? bookings.filter((b) => !isActive(b)) : bookings.filter((b) => isActive(b) && (b.status === "in_progress") === (tab === "repair")).reverse();

  return (
    <DashShell title="Garage dashboard" current={tab} onSelect={(id) => setTab(id as typeof tab)} onSignOut={admin.signOut}
      items={[{ id: "waiting", label: "Waiting" }, { id: "repair", label: "In repair" }, { id: "closed", label: "Closed" }]}>
      <div className="dash-cards">
        <div className="dash-card"><h2>{bookings.filter((b) => isActive(b) && b.status !== "in_progress").length}</h2><p>Waiting</p></div>
        <div className="dash-card"><h2>{bookings.filter((b) => b.status === "in_progress").length}</h2><p>In repair</p></div>
        <div className="dash-card"><h2>{bookings.filter((b) => !isActive(b)).length}</h2><p>Closed</p></div>
      </div>
      <div className="qwrap">
        <table className="qtable" style={{ minWidth: 820 }}>
          <thead><tr>{tab !== "closed" && <th>#</th>}<th>Car ID</th><th>Customer</th><th>Car</th><th>Service &amp; issue</th><th>Date &amp; time</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={8} className="empty">No bookings here.</td></tr>}
            {list.map((b, i) => (
              <tr key={b._id}>
                {tab !== "closed" && <td>{i + 1}</td>}
                <td><b>{b.carId}</b></td>
                <td>{b.customerName}<br /><span className="muted">{b.phone}</span></td>
                <td>{b.vehicleType && <b>{b.vehicleType} </b>}{[b.make, b.model, b.year].filter(Boolean).join(" ")}</td>
                <td>{b.service}{b.issue && <><br /><span className="muted">{b.issue}</span></>}</td>
                <td>{[b.date, b.time].filter(Boolean).join(" · ")}</td>
                <td><span className={`badge ${statusUi[b.status].cls}`}>{statusUi[b.status].text}</span></td>
                <td>
                  {isActive(b) ? (
                    <div className="actions">
                      {next[b.status] && <button className="btn btn-primary btn-sm" onClick={() => setStatus(b, next[b.status]!.to)}>{next[b.status]!.label}</button>}
                      <button className="btn btn-outline" onClick={() => setStatus(b, "cancelled")}>Cancel</button>
                    </div>
                  ) : <span className="muted">Car ID no longer valid</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashShell>
  );
}

export default function GarageDashboard() {
  return <AdminGate role="garage" title="Garage dashboard">{(admin) => <Bookings admin={admin} />}</AdminGate>;
}
