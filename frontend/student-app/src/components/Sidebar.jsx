import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  User,
  FileText,
  Map,
  FolderOpen,
  CheckSquare,
  Search,
  Bell,
  LifeBuoy,
  CreditCard,
  Upload,
  ListTodo,
  Calendar,
  Settings,
  Bot,
  LogOut,
  Building2,
  Menu,
  X
} from "lucide-react";
import { cn } from "../lib/utils";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "My Profile", href: "/profile", icon: User },
  { name: "My Application", href: "/application", icon: FileText },
  { name: "Status Tracker", href: "/status", icon: Map },
  { name: "Documents", href: "/documents", icon: FolderOpen },
  { name: "Checklist", href: "/checklist", icon: CheckSquare },
  { name: "Explore Universities", href: "/universities", icon: Building2 },
  { name: "Study Options", href: "/study-options", icon: Search },
  { name: "Notifications", href: "/notifications", icon: Bell },
  { name: "Support", href: "/support", icon: LifeBuoy },
  { name: "Payments", href: "/payments", icon: CreditCard },
  { name: "Receipts", href: "/receipts", icon: Upload },
  { name: "Onboarding", href: "/onboarding", icon: ListTodo },
  { name: "Appointments", href: "/appointments", icon: Calendar },
  { name: "AI Assistant", href: "/ai-assistant", icon: Bot },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  // Build display name from the JWT user object returned by the backend
  const displayName = user?.first_name
    ? `${user.first_name} ${user.last_name || ""}`.trim()
    : user?.email?.split("@")[0] || "Student";

  function handleLogout() {
    logout();           // clears localStorage + state
    navigate("/login");
  }

  const SidebarContent = () => (
    <>
      <div
        onClick={() => { navigate("/"); setMobileOpen(false); }}
        className="p-6 flex items-center space-x-3 cursor-pointer group hover:opacity-80 transition-all active:scale-95"
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-[#0f3b7f] flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/30 group-hover:rotate-6 transition-transform">
          U
        </div>
        <div className="flex flex-col">
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-[#0f3b7f]">
            Urpave
          </span>
          <span className="text-[10px] font-bold text-[#f3811f] uppercase tracking-widest -mt-1">Student Portal</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 scrollbar-hide">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => cn(
              "flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all duration-200 group",
              isActive
                ? "bg-blue-50 text-[#0f3b7f] font-bold shadow-sm"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <item.icon className="w-5 h-5 transition-transform group-hover:scale-110" />
            <span className="text-sm font-medium">{item.name}</span>
          </NavLink>
        ))}
      </div>

      <div className="p-4 border-t border-slate-100 space-y-3">
        <div className="flex items-center space-x-3 px-3 py-2">
          <div className="w-10 h-10 rounded-full bg-blue-50 border-2 border-white overflow-hidden shrink-0 shadow-sm">
            <div className="w-full h-full flex items-center justify-center text-[#0f3b7f] font-bold">
              {displayName.charAt(0).toUpperCase() || "S"}
            </div>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-bold text-slate-900 truncate">
              {displayName}
            </span>
            <span className="text-[10px] font-medium text-slate-500 truncate">
              {user?.email || "student@urpave.com"}
            </span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-3 py-2 rounded-xl text-red-500 hover:bg-red-50 transition-all font-bold text-sm active:scale-95"
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation menu"
        className="md:hidden fixed top-4 left-4 z-50 p-2.5 bg-white border border-slate-200 rounded-xl shadow-md text-slate-700 hover:bg-slate-50 transition-colors"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={cn(
          "md:hidden fixed left-0 top-0 bottom-0 w-72 z-50 flex flex-col bg-white/95 backdrop-blur-md border-r border-slate-100 shadow-2xl transition-transform duration-300",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <button
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        <SidebarContent />
      </aside>

      {/* Desktop sidebar */}
      <aside className="w-64 h-screen glass-card border-r fixed left-0 top-0 hidden md:flex flex-col z-40 bg-white/80 backdrop-blur-md">
        <SidebarContent />
      </aside>
    </>
  );
}
