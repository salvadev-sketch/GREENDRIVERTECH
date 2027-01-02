import { Link } from "react-router-dom";
import { useAuthUser } from "../../components/useAuthUser";
import type { StaffRole } from "../../../../shared/roles";

const cards: { role: StaffRole; title: string; text: string; to: string }[] = [
  { role: "owner", title: "Owner", text: "Today's work, shop, sellers and staff.", to: "/dashboard/shop" },
  { role: "chairperson", title: "Chairperson", text: "Approvals and reports.", to: "/dashboard/office/chairperson" },
  { role: "vice_chairperson", title: "Vice Chairperson", text: "Confirms when the Chairperson cannot.", to: "/dashboard/office/vice_chairperson" },
  { role: "secretary", title: "Secretary", text: "Reports and contribution records.", to: "/dashboard/office/secretary" },
  { role: "treasurer", title: "Treasurer", text: "Member contributions and the association account.", to: "/dashboard/office/treasurer" },
  { role: "shop_staff", title: "Shop staff", text: "Orders, China requests, parts and sellers.", to: "/dashboard/shop" },
  { role: "garage_staff", title: "Garage staff", text: "Bookings and the waiting list.", to: "/dashboard/garage" },
  { role: "marketing", title: "Marketing", text: "Website and social media.", to: "/dashboard/office/marketing" },
  { role: "seller", title: "Seller", text: "Your parts, orders and earnings.", to: "/dashboard/seller" },
];

export default function DashboardHome() {
  const { roles } = useAuthUser();
  return (
    <main className="container">
      <h1 style={{ margin: "32px 0", fontSize: 44 }}>Dashboard</h1>
      <div className="dash-cards">
        {cards.map((c) => (
          <div className="dash-card" key={c.role}>
            <h2>{c.title}</h2>
            <p>{c.text}{roles.includes(c.role) && <b> Your role.</b>}</p>
            <Link to={c.to} className="btn btn-primary">Open</Link>
          </div>
        ))}
      </div>
    </main>
  );
}
