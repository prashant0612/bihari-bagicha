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

const adminPages = new Map([
  ["/admin", AdminDashboard],
  ["/admin/sellers", AdminSellers],
  ["/admin/products", AdminProducts],
  ["/admin/orders", AdminOrders],
  ["/admin/settings", AdminSettings],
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
  const AdminPage = adminPages.get(window.location.pathname.replace(/\/$/, ""));
  if (AdminPage) {
    return <AdminPage />;
  }

  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
