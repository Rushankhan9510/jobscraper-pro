import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Bookmark, Bell, User,
  Settings, LogOut, Briefcase, ChevronRight,
  Shield,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import clsx from "clsx";

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/saved",     icon: Bookmark,        label: "Saved Jobs" },
  { to: "/alerts",    icon: Bell,            label: "Job Alerts" },
  { to: "/profile",   icon: User,            label: "Profile" },
];

const adminItems = [
  { to: "/admin",           icon: Shield,          label: "Overview" },
  { to: "/admin/sources",   icon: Settings,        label: "Sources" },
  { to: "/admin/jobs",      icon: Briefcase,       label: "All Jobs" },
  { to: "/admin/logs",      icon: ChevronRight,    label: "Scrape Logs" },
];

function NavItem({ to, icon: Icon, label }) {
  return (
    <NavLink
      to={to}
      end={to === "/admin"}
      className={({ isActive }) =>
        clsx(
          "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group",
          isActive
            ? "bg-sky-500/15 text-sky-400 border border-sky-500/20"
            : "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
        )
      }
    >
      <Icon size={17} className="shrink-0" />
      <span>{label}</span>
    </NavLink>
  );
}

export default function Sidebar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="fixed top-0 left-0 h-full w-60 bg-slate-900 border-r border-slate-800 flex flex-col z-40">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center">
            <Briefcase size={16} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-100 leading-none">JobScraper</p>
            <p className="text-xs text-sky-400 font-medium">Pro</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="px-3 mb-2 text-[10px] uppercase tracking-widest text-slate-500 font-semibold">
          Main
        </p>
        {navItems.map((item) => (
          <NavItem key={item.to} {...item} />
        ))}

        {isAdmin && (
          <>
            <p className="px-3 mt-5 mb-2 text-[10px] uppercase tracking-widest text-slate-500 font-semibold">
              Admin
            </p>
            {adminItems.map((item) => (
              <NavItem key={item.to} {...item} />
            ))}
          </>
        )}
      </nav>

      {/* User card */}
      <div className="px-3 py-3 border-t border-slate-800">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-800/50">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
            {user?.full_name?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-200 truncate">{user?.full_name}</p>
            <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-slate-500 hover:text-red-400 transition-colors"
            title="Logout"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}
