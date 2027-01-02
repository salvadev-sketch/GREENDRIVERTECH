import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AdminCtx } from "../../components/AdminGate";
import { api } from "../../api";
import { onLoadError } from "../../loadError";
import type { Booking, Order } from "../../../../shared/types";

/** What needs the owner's action now. */
export default function OwnerToday({ admin, open }: { admin: AdminCtx; open: (tab: "orders" | "sellers") => void }) {
  const [count, setCount] = useState<{ pay: number; cars: number; sellers: number }>();

  useEffect(() => {
    const get = <T,>(path: string) => api<T>(path, { headers: admin.headers });
    Promise.all([get<Order[]>("/orders"), get<Booking[]>("/bookings"), get<{ status: string }[]>("/admin/sellers")])
      .then(([orders, bookings, sellers]) => setCount({
        pay: orders.filter((o) => o.status === "pending").length,
        cars: bookings.filter((b) => b.status === "pending").length,
        sellers: sellers.filter((s) => s.status === "pending").length,
      }))
      .catch((e) => onLoadError(e, admin.signOut));
  }, [admin]);

  if (!count) return <p className="empty">Loading...</p>;
  return (
    <div className="dash-cards">
      <div className="dash-card"><h2>{count.pay}</h2><p>Payments to check</p><button className="btn btn-primary" onClick={() => open("orders")}>Open orders</button></div>
      <div className="dash-card"><h2>{count.cars}</h2><p>New car bookings</p><Link className="btn btn-primary" to="/dashboard/garage">Open garage</Link></div>
      <div className="dash-card"><h2>{count.sellers}</h2><p>Sellers waiting for approval</p><button className="btn btn-primary" onClick={() => open("sellers")}>Open sellers</button></div>
    </div>
  );
}
