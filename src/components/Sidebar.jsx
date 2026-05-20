import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, House, SidebarClose } from "lucide-react";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

const Sidebar = ({ items, title = "Dashboard" }) => {
  const [open, setOpen] = useState(false);

  // Home counts as 1 slot, so reserve 3 slots for nav items in the bar
  const barItems = items.slice(0, 3);
  const drawerItems = items.slice(3);

  return (
    <>
      {/* ─── Desktop: persistent left sidebar ─────────────────────────────── */}
      <aside className="hidden min-h-screen min-w-64 border-r border-brand-border bg-brand-secbg px-4 py-6 md:block">
        <p className="px-3 font-display text-lg font-semibold text-brand-softEmerald">
          {title}
        </p>
        <div className="mt-6 space-y-2">
          {/* Home link */}
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2 text-sm ${
                isActive
                  ? "bg-brand-emerald/20 text-brand-softEmerald"
                  : "text-brand-muted hover:bg-white/5"
              }`
            }
          >
            <House className="h-4 w-4" />
            Home
          </NavLink>

          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2 text-sm ${
                  isActive
                    ? "bg-brand-emerald/20 text-brand-softEmerald"
                    : "text-brand-muted hover:bg-white/5"
                }`
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </div>
      </aside>

      {/* ─── Mobile: fixed bottom action bar ─────────────────────────────── */}
      <nav className=" inset-x-0 z-40 flex items-center justify-around border-t border-brand-border bg-brand-secbg px-2 py-2 md:hidden">
        {/* Home tab — always first */}
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] font-medium transition-colors ${
              isActive ? "text-brand-softEmerald" : "text-brand-muted"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                  isActive ? "bg-brand-emerald/20" : "hover:bg-white/5"
                }`}
              >
                <House className="h-4 w-4" />
              </span>
              Home
            </>
          )}
        </NavLink>

        {barItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] font-medium transition-colors ${
                isActive ? "text-brand-softEmerald" : "text-brand-muted"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                    isActive ? "bg-brand-emerald/20" : "hover:bg-white/5"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                </span>
                {item.label}
              </>
            )}
          </NavLink>
        ))}

        {/* "More" button — only when there are overflow items */}
        {drawerItems.length > 0 && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] font-medium text-brand-muted"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/5">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <circle cx="5" cy="12" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="19" cy="12" r="2" />
              </svg>
            </span>
            More
          </button>
        )}
      </nav>

      {/* ─── Mobile: slide-up drawer for overflow items ───────────────────── */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.aside
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-0 inset-x-0 rounded-t-2xl border-t border-brand-border bg-brand-secbg px-4 pt-4 pb-8"
            >
              {/* Drag handle */}
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20" />

              <div className="mb-4 flex items-center justify-between">
                <p className="font-display text-sm font-semibold text-brand-softEmerald">
                  More
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-2 hover:bg-white/10"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-1">
                {drawerItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${
                        isActive
                          ? "bg-brand-emerald/20 text-brand-softEmerald"
                          : "text-brand-muted hover:bg-white/5"
                      }`
                    }
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
