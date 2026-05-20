import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

const MainLayout = () => (
  <div className="min-h-screen bg-brand-bg text-brand-text">
    <main>
      <Navbar />
      <Outlet />
    </main>
    <footer className="border-t border-brand-border bg-[#030711] px-4 py-8 text-center text-sm text-brand-muted">
      TradeAcademy Pro © {new Date().getFullYear()} - Professional trading
      education platform.
    </footer>
  </div>
);

export default MainLayout;
