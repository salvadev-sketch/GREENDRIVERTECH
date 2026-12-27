import { useState } from "react";
import AdminGate from "../../components/AdminGate";
import ShopParts from "./ShopParts";
import SellerOrders from "./SellerOrders";
import SellerPayout from "./SellerPayout";

type Tab = "orders" | "parts" | "payout";

export default function SellerDashboard() {
  const [tab, setTab] = useState<Tab>("orders");
  return (
    <AdminGate role="seller" title="Seller dashboard">
      {(admin) => (
        <main className="container" style={{ paddingBottom: 96 }}>
          <div className="shop-head" style={{ marginTop: 32 }}>
            <h1 style={{ margin: 0, fontSize: 44 }}>Seller dashboard</h1>
            <button className="btn btn-outline" onClick={admin.signOut}>Sign out</button>
          </div>
          <div className="tabs">
            <button className={`btn ${tab === "orders" ? "btn-primary" : "btn-light"}`} onClick={() => setTab("orders")}>Orders &amp; earnings</button>
            <button className={`btn ${tab === "parts" ? "btn-primary" : "btn-light"}`} onClick={() => setTab("parts")}>My parts</button>
            <button className={`btn ${tab === "payout" ? "btn-primary" : "btn-light"}`} onClick={() => setTab("payout")}>Payout details</button>
          </div>
          {tab === "orders" && <SellerOrders admin={admin} />}
          {tab === "parts" && <ShopParts admin={admin} base="/seller/parts" seller />}
          {tab === "payout" && <SellerPayout admin={admin} />}
        </main>
      )}
    </AdminGate>
  );
}
