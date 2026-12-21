import { NavLink, Outlet } from "react-router-dom";
import { association } from "../../data/association";

const links = [
  { to: "/association", label: "About", end: true },
  { to: "/association/activities", label: "Activities" },
  { to: "/association/leadership", label: "Leadership" },
  { to: "/association/contact", label: "Contact" },
  { to: "/association/join", label: "Join" },
];

export default function AssociationLayout() {
  return (
    <main className="container assoc">
      <p className="eyebrow">Association</p>
      <p className="assoc-name">{association.name}</p>
      <nav className="assoc-nav" aria-label="Association sections">
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} className="nav-btn">{l.label}</NavLink>
        ))}
      </nav>
      <Outlet />
    </main>
  );
}
