import "../../dashboard.css";
import { useAuthUser } from "../../components/useAuthUser";
import { dashboardFor } from "../../../../shared/roles";
import { Link } from "react-router-dom";

export default function DashboardHome() {
  const { role } = useAuthUser();
  // Signed out or a customer: show all, so people can reach the right sign-in. Staff and sellers see only theirs.
  const show = (path: string) => !dashboardFor(role) || role === "owner" ? !(role === "owner" && path === "/dashboard/seller") : dashboardFor(role) === path;
  return (
    <div className="dash"><main className="container dash-body">
      <h1 style={{ margin: 0, padding: "32px 0", fontSize: 32 }}>Dashboard</h1>
      <div className="dash-cards">
        {show("/dashboard/shop") && (
        <div className="dash-card">
          <h2>Shop dashboard</h2>
          <p>Orders and payments, requests for parts from China, and the parts catalogue (prices and stock).</p>
          <Link to="/dashboard/shop" className="btn btn-primary">Open shop dashboard</Link>
        </div>
        )}
        {show("/dashboard/garage") && (
        <div className="dash-card">
          <h2>Garage dashboard</h2>
          <p>Service bookings and the waiting list: confirm, start repairs and close cars that are fixed.</p>
          <Link to="/dashboard/garage" className="btn btn-primary">Open garage dashboard</Link>
        </div>
        )}
        {show("/dashboard/seller") && (
        <div className="dash-card">
          <h2>Seller dashboard</h2>
          <p>For marketplace sellers: your parts and stock, orders for your parts, and what we owe you. <Link to="/sell"><b>Not a seller yet? Apply</b></Link></p>
          <Link to="/dashboard/seller" className="btn btn-primary">Open seller dashboard</Link>
        </div>
        )}
      </div>
    </main></div>
  );
}
