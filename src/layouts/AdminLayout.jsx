import { BookOpenCheck, ShoppingBag, Users } from "lucide-react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

const adminSidebarItems = [
  { to: "/admin", label: "Courses", icon: BookOpenCheck },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/orders", label: "Purchases", icon: ShoppingBag },
];

const AdminLayout = () => (
  <div className="overflow-x-auto flex flex-col-reverse md:flex-row h-svh">
    <Sidebar title="Admin Console" items={adminSidebarItems} />
    <Outlet />
  </div>
);

export default AdminLayout;
