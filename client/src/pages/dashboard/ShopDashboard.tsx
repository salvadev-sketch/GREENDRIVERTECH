import { useState } from "react";
import AdminGate from "../../components/AdminGate";
import OwnerToday from "./OwnerToday";
import ShopOrders from "./ShopOrders";
import ShopChina from "./ShopChina";
import ShopParts from "./ShopParts";
import ShopSellers from "./ShopSellers";
import OwnerSellers from "./OwnerSellers";
import OwnerPayouts from "./OwnerPayouts";
import OwnerStaff from "./OwnerStaff";

type Tab = "today" | "orders" | "china" | "parts" | "sellers" | "payouts" | "staff";
const tabs: { id: Tab; label: string }[] = [
  { id: "orders", label: "Orders" }, { id: "china", label: "China requests" }, { id: "parts", label: "Parts" },
];
// Only the owner manages marketplace sellers, pays them out and creates staff.
const ownerTabs: { id: Tab; label: string }[] = [{ id: "sellers", label: "Sellers" }, { id: "payouts", label: "Payouts" }, { id: "staff", label: "Staff" }];

export default function ShopDashboard() {
  const [tab, setTab] = useState<Tab>();
  return (
    <AdminGate role="shop" title="Shop dashboard">
      {(admin) => {
        const current: Tab = tab ?? (admin.role === "owner" ? "today" : "orders");
        return (
        <main className="container" style={{ paddingBottom: 96 }}>
          <div className="shop-head" style={{ marginTop: 32 }}>
            <h1 style={{ margin: 0, fontSize: 44 }}>Shop dashboard</h1>
            <button className="btn btn-outline" onClick={admin.signOut}>Sign out</button>
          </div>
          <div className="tabs">
            {(admin.role === "owner" ? [{ id: "today" as Tab, label: "Today" }, ...tabs, ...ownerTabs] : [...tabs, { id: "sellers" as Tab, label: "Sellers" }]).map((t) => (
              <button key={t.id} className={`btn ${current === t.id ? "btn-primary" : "btn-light"}`} onClick={() => setTab(t.id)}>{t.label}</button>
            ))}
          </div>
          {current === "today" && admin.role === "owner" && <OwnerToday admin={admin} open={setTab} />}
          {current === "orders" && <ShopOrders admin={admin} />}
          {current === "china" && <ShopChina admin={admin} />}
          {current === "parts" && <ShopParts admin={admin} />}
          {current === "sellers" && admin.role === "owner" && <OwnerSellers admin={admin} />}
          {current === "sellers" && admin.role !== "owner" && <ShopSellers admin={admin} />}
          {current === "payouts" && admin.role === "owner" && <OwnerPayouts admin={admin} />}
          {current === "staff" && admin.role === "owner" && <OwnerStaff admin={admin} />}
        </main>
        );
      }}
    </AdminGate>
  );
}
