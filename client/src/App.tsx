import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Landing from "./pages/Landing";
import MarketHome from "./pages/MarketHome";
import AssociationLayout from "./pages/association/AssociationLayout";
import AssociationHome from "./pages/association/AssociationHome";
import Activities from "./pages/association/Activities";
import Leadership from "./pages/association/Leadership";
import AssociationContact from "./pages/association/AssociationContact";
import Join from "./pages/association/Join";
import Shop from "./pages/Shop";
import Garage from "./pages/Garage";
import ChinaRequest from "./pages/ChinaRequest";
import About from "./pages/About";
import Contact from "./pages/Contact";
import PartDetail from "./pages/PartDetail";
import TrackOrder from "./pages/TrackOrder";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Order from "./pages/Order";
import OfficeDashboard from "./pages/dashboard/OfficeDashboard";
import DashboardHome from "./pages/dashboard/DashboardHome";
import GarageDashboard from "./pages/dashboard/GarageDashboard";
import ShopDashboard from "./pages/dashboard/ShopDashboard";
import SellerDashboard from "./pages/dashboard/SellerDashboard";
import BecomeSeller from "./pages/BecomeSeller";
import Account from "./pages/account/Account";
import StaffCardCheck from "./pages/StaffCardCheck";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/market" element={<MarketHome />} />
        <Route path="/association" element={<AssociationLayout />}>
          <Route index element={<AssociationHome />} />
          <Route path="activities" element={<Activities />} />
          <Route path="leadership" element={<Leadership />} />
          <Route path="contact" element={<AssociationContact />} />
          <Route path="join" element={<Join />} />
        </Route>
        <Route path="/shop" element={<Shop />} />
        <Route path="/shop/:id" element={<PartDetail />} />
        <Route path="/garage" element={<Garage />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/china" element={<ChinaRequest />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order" element={<Order />} />
        <Route path="/track-order" element={<TrackOrder />} />
        <Route path="/account" element={<Account />} />
        <Route path="/dashboard" element={<DashboardHome />} />
        <Route path="/dashboard/shop" element={<ShopDashboard />} />
        <Route path="/dashboard/garage" element={<GarageDashboard />} />
        <Route path="/dashboard/office/:role" element={<OfficeDashboard />} />
        <Route path="/dashboard/seller" element={<SellerDashboard />} />
        <Route path="/card/:cardNo" element={<StaffCardCheck />} />
        <Route path="/sell" element={<BecomeSeller />} />
      </Route>
    </Routes>
  );
}
