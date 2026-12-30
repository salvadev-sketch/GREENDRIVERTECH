import { useLayoutEffect } from "react";
import { Link, Outlet, useLocation, useNavigationType } from "react-router-dom";
import Navbar from "./Navbar";
import { site } from "../siteInfo";

export default function Layout() {
  const { key, hash } = useLocation();
  const type = useNavigationType();
  // A clicked link starts at the top, where the navbar is. Back/forward and #anchors keep their own position.
  useLayoutEffect(() => { if (type !== "POP" && !hash) window.scrollTo(0, 0); }, [key, hash, type]);

  return (
    <>
      <Navbar />
      <Outlet />
      <footer className="site-footer">
        <div className="container">
          <div className="cols">
            <div style={{ flex: "1 1 320px" }}>
              <b style={{ fontSize: 20 }}>{site.name}</b>
              <p style={{ maxWidth: 380 }}>BEV and HEV garage services and spare parts in Kigali, Rwanda.</p>
            </div>
            <div><b>Company</b><p><Link to="/">Home</Link><br /><Link to="/about">About us</Link><br /><Link to="/contact">Contact us</Link></p></div>
            <div><b>Sellers and staff</b><p><Link to="/sell">Sell with us</Link><br /><Link to="/account">My account</Link><br /><Link to="/dashboard">Staff dashboard</Link></p></div>
            <div><b>Get in touch</b><p><a href={site.whatsappLink} target="_blank" rel="noopener noreferrer">WhatsApp {site.whatsappDisplay}</a><br />Kigali City, Rwanda</p></div>
          </div>
          <p className="copy">© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
