import DashShell from "../../components/DashShell";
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
        <DashShell title="Seller dashboard" current={tab} onSelect={(id) => setTab(id as Tab)} onSignOut={admin.signOut}
          items={[{ id: "orders", label: "Orders & earnings" }, { id: "parts", label: "My parts" }, { id: "payout", label: "Payout details" }]}>
          {tab === "orders" && <SellerOrders admin={admin} />}
          {tab === "parts" && <ShopParts admin={admin} base="/seller/parts" seller />}
          {tab === "payout" && <SellerPayout admin={admin} />}
        </DashShell>
      )}
    </AdminGate>
  );
}
