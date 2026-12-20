import { useState } from "react";
import AdminGate from "../../components/AdminGate";
import ShopOrders from "./ShopOrders";
import ShopChina from "./ShopChina";
import ShopParts from "./ShopParts";
import OwnerSellers from "./OwnerSellers";
import OwnerPayouts from "./OwnerPayouts";

type Tab = "orders" | "china" | "parts" | "sellers" | "payouts";
const tabs: { id: Tab; label: string }[] = [
  { id: "orders", label: "Orders" }, { id: "china", label: "China requests" }, { id: "parts", label: "Parts" },
];
// Only the owner manages marketplace sellers and pays them out.
const ownerTabs: { id: Tab; label: string }[] = [{ id: "sellers", label: "Sellers" }, { id: "payouts", label: "Payouts" }];

export default function ShopDashboard() {
  const [tab, setTab] = useState<Tab>("orders");
  return (
    <AdminGate role="shop" title="Shop dashboard">
      {(admin) => (
        <main className="container" style={{ paddingBottom: 96 }}>
          <div className="shop-head" style={{ marginTop: 32 }}>
            <h1 style={{ margin: 0, fontSize: 44 }}>Shop dashboard</h1>
            <button className="btn btn-outline" onClick={admin.signOut}>Sign out</button>
          </div>
          <div className="tabs">
            {(admin.role === "owner" ? [...tabs, ...ownerTabs] : tabs).map((t) => (
              <button key={t.id} className={`btn ${tab === t.id ? "btn-primary" : "btn-light"}`} onClick={() => setTab(t.id)}>{t.label}</button>
            ))}
          </div>
          {tab === "orders" && <ShopOrders admin={admin} />}
          {tab === "china" && <ShopChina admin={admin} />}
          {tab === "parts" && <ShopParts admin={admin} />}
          {tab === "sellers" && admin.role === "owner" && <OwnerSellers admin={admin} />}
          {tab === "payouts" && admin.role === "owner" && <OwnerPayouts admin={admin} />}
        </main>
      )}
    </AdminGate>
  );
}
