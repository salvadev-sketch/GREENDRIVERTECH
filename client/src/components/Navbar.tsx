import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "./CartContext";
import { useAuthUser } from "./useAuthUser";
import { dashboardFor } from "../../../shared/roles";
import { site } from "../siteInfo";

const icon = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "#0F1B1E", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const cls = ({ isActive }: { isActive: boolean }) => `nav-link${isActive ? " active" : ""}`;

/** Links in this order: Home, About (the association), Contact, Shop, Garage. */
export const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/association", label: "About", end: false },
  { to: "/contact", label: "Contact", end: false },
  { to: "/market", label: "Shop", end: false },
  { to: "/garage", label: "Garage", end: false },
];

/** Navbar: logo, five links, cart and Sign in on the right. Under 768 px the links move into a hamburger menu. */
export default function Navbar() {
  const { count } = useCart();
  const { signedIn, signOut, role } = useAuthUser();
  const dashboard = dashboardFor(role);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  // The cart shows on shop pages only, and only when it has something in it.
  const inShop = /^\/(market|shop|cart|checkout)(\/|$)/.test(pathname);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const logout = () => { signOut?.(); setOpen(false); navigate("/"); };
  const auth = signedIn ? (
    <>
      {dashboard ? <Link to={dashboard} className="nav-link">My dashboard</Link> : <Link to="/account" className="nav-link">My account</Link>}
      <button type="button" className="nav-btn" onClick={logout}>Sign out</button>
    </>
  ) : (
    <NavLink to="/account" className={({ isActive }) => `nav-btn${isActive ? " active" : ""}`}>Sign in</NavLink>
  );

  return (
    <header className="site-header">
      <div className="container topbar">
        <Link to="/" className="logo"><img src="/logo.svg" alt="" width="36" height="36" />{site.name}</Link>
        <nav id="main-menu" className={`main-nav${open ? " open" : ""}`} aria-label="Main">
          {NAV_LINKS.map((l) => <NavLink key={l.to} to={l.to} end={l.end} className={cls}>{l.label}</NavLink>)}
          <div className="menu-auth">{auth}</div>
        </nav>
        <div className="tools">
          {inShop && count > 0 && <Link to="/cart" aria-label={`Cart, ${count} items`}>
            <svg {...icon} aria-hidden="true"><path d="M5 8h14l-1 12H6z" /><path d="M9 8a3 3 0 0 1 6 0" /></svg>
            <span className="cart-text">Cart ({count})</span>
          </Link>}
          <div className="tools-auth">{auth}</div>
          <button type="button" className="burger" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="main-menu" onClick={() => setOpen((o) => !o)}>
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
  );
}
