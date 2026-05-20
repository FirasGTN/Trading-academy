import { CircleHelp, Download, LayoutDashboard, Settings, User } from "lucide-react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

export const dashboardSidebarItems = [
  { to: "/dashboard", label: "My Courses", icon: LayoutDashboard },
  { to: "/dashboard/progress", label: "Progress", icon: CircleHelp },
  { to: "/dashboard/downloads", label: "Downloads", icon: Download },
  { to: "/dashboard/profile", label: "Profile", icon: User },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];

const DashboardLayout = () => (
  <div className="h-svh bg-[#030711] flex flex-col-reverse md:flex-row">
    <Sidebar title="Student Hub" items={dashboardSidebarItems} />
    <section className="flex-1 px-4 py-6 md:px-8">
      <Outlet />
    </section>
  </div>
);

export default DashboardLayout;
