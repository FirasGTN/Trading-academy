import { motion } from "framer-motion";
import { Menu, TrendingUp, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const navigationItems = [
  { to: "/", label: "Home" },
  { to: "/courses", label: "Courses" },
];

const activeClass = "text-brand-softEmerald";

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
    setMobileOpen(false);
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="fixed w-full top-6 z-50 px-8">
      <nav className="bg-brand-card border-b border-brand-emerald border-opacity-80 shadow-2xl shadow-brand-emerald/20  mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-8 ring-1 ring-opacity-10 ring-white rounded-full backdrop-blur-md">
        <Link
          to="/"
          className="flex items-center gap-2 font-display text-xl font-semibold"
        >
          <TrendingUp className="h-5 w-5 text-brand-emerald" />
          TradeAcademy Pro
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navigationItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors hover:text-brand-softEmerald ${
                  isActive ? activeClass : "text-brand-muted"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {!isAuthenticated ? (
            <>
              <Link className="btn-secondary text-sm" to="/login">
                Login
              </Link>
              <Link className="btn-primary text-sm" to="/register">
                Start Learning
              </Link>
            </>
          ) : (
            <>
              {isAdmin ? (
                <Link className="btn-secondary text-sm" to="/admin">
                  Admin Panel
                </Link>
              ) : (
                <Link className="btn-secondary text-sm" to="/dashboard">
                  Dashboard
                </Link>
              )}
              <button
                className="btn-primary text-sm"
                onClick={handleLogout}
                type="button"
              >
                Logout
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex rounded-lg border border-brand-border p-2 text-brand-text md:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </nav>

      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="border-t border-brand-border bg-[#030711] px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-3">
            {navigationItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={closeMobile}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm ${
                    isActive
                      ? "bg-white/10 text-brand-softEmerald"
                      : "text-brand-muted"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  className="btn-secondary"
                  onClick={closeMobile}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn-primary"
                  onClick={closeMobile}
                >
                  Start Learning
                </Link>
              </>
            ) : (
              <>
                <Link
                  to={isAdmin ? "/admin" : "/dashboard"}
                  className="btn-secondary"
                  onClick={closeMobile}
                >
                  {isAdmin ? "Admin Panel" : "Dashboard"}
                </Link>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </motion.div>
      )}
    </header>
  );
};

export default Navbar;
