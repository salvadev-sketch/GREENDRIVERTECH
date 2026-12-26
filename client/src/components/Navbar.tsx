import { Link, NavLink, useNavigate } from "react-router-dom";
import { useCart } from "./CartContext";
import { useAuthUser } from "./useAuthUser";
import { site } from "../siteInfo";

const icon = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "#0F1B1E", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const cls = ({ isActive }: { isActive: boolean }) => `nav-btn${isActive ? " active" : ""}`;

/** Navbar: logo, three buttons (Market, Garage, Sign out / Sign in) and the cart. On phones the buttons sit on the right, on tablet and desktop on the left. */
export default function Navbar() {
  const { count } = useCart();
  const { signedIn, signOut } = useAuthUser();
  const navigate = useNavigate();
  return (
    <header className="site-header">
      <div className="container topbar">
        <Link to="/" className="logo">{site.name}</Link>
        <nav className="main-nav" aria-label="Main">
          <NavLink to="/market" className={cls}>Market</NavLink>
          <NavLink to="/garage" className={cls}>Garage</NavLink>
          {signedIn
            ? <button type="button" className="nav-btn" onClick={() => { signOut?.(); navigate("/"); }}>Sign out</button>
            : <NavLink to="/account" className={cls}>Sign in</NavLink>}
        </nav>
        <div className="tools">
          {signedIn && <Link to="/account">My account</Link>}
          <Link to="/cart" aria-label={count > 0 ? `Cart, ${count} items` : "Cart"}>
            <svg {...icon} aria-hidden="true"><path d="M5 8h14l-1 12H6z" /><path d="M9 8a3 3 0 0 1 6 0" /></svg>Cart{count > 0 ? ` (${count})` : ""}
          </Link>
        </div>
      </div>
    </header>
  );
}
