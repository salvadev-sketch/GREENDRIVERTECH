import { useState } from "react";
import AdminGate from "../../components/AdminGate";
import ShopOrders from "./ShopOrders";
import ShopChina from "./ShopChina";
import ShopParts from "./ShopParts";
import OwnerSellers from "./OwnerSellers";
import OwnerPayouts from "./OwnerPayouts";
import OwnerStaff from "./OwnerStaff";

type Tab = "orders" | "china" | "parts" | "sellers" | "payouts" | "staff";
const tabs: { id: Tab; label: string }[] = [
  { id: "orders", label: "Orders" }, { id: "china", label: "China requests" }, { id: "parts", label: "Parts" },
];
// Only the owner manages marketplace sellers, pays them out and creates staff.
const ownerTabs: { id: Tab; label: string }[] = [{ id: "sellers", label: "Sellers" }, { id: "payouts", label: "Payouts" }, { id: "staff", label: "Staff" }];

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
          {tab === "staff" && admin.role === "owner" && <OwnerStaff admin={admin} />}
        </main>
      )}
    </AdminGate>
  );
}
