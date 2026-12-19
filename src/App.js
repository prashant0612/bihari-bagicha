import { StoreProvider, useStore } from "./context/StoreContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import QuickView from "./components/QuickView";
import Checkout from "./components/Checkout";
import OrderSuccess from "./components/OrderSuccess";
import Orders from "./components/Orders";
import Toast from "./components/Toast";
import BackToTop from "./components/BackToTop";
import Home from "./pages/Home";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminSellers from "./pages/admin/AdminSellers";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminSettlements from "./pages/admin/AdminSettlements";
import AdminReturns from "./pages/admin/AdminReturns";
import AdminNotifications from "./pages/admin/AdminNotifications";
import ModeratorDashboard from "./pages/admin/ModeratorDashboard";
import SellerDashboard from "./pages/seller/SellerDashboard";
import SellerEarnings from "./pages/seller/SellerEarnings";

const workspacePages = new Map([
  ["/admin", AdminDashboard],
  ["/admin/sellers", AdminSellers],
  ["/admin/products", AdminProducts],
  ["/admin/orders", AdminOrders],
  ["/admin/settings", AdminSettings],
  ["/admin/settlements", AdminSettlements],
  ["/admin/returns", AdminReturns],
  ["/admin/notifications", AdminNotifications],
  ["/seller", SellerDashboard],
  ["/seller/earnings", SellerEarnings],
  ["/moderator", ModeratorDashboard],
  ["/moderator/sellers", AdminSellers],
  ["/moderator/products", AdminProducts],
]);

function Shell() {
  const { view } = useStore();

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 font-sans text-stone-800 antialiased">
      <Header />

      <div key={view} className="animate-fade-in flex-1">
        {view === "home" && <Home />}
        {view === "checkout" && <Checkout />}
        {view === "success" && <OrderSuccess />}
        {view === "orders" && <Orders />}
      </div>

      <Footer />

      {/* Overlays */}
      <CartDrawer />
      <QuickView />
      <Toast />
      <BackToTop />
    </div>
  );
}

export default function App() {
  const pathname = window.location.pathname.replace(/\/$/, "");
  const WorkspacePage = workspacePages.get(pathname);
  if (WorkspacePage) {
    return <WorkspacePage moderator={pathname.startsWith("/moderator/")} />;
  }

  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
