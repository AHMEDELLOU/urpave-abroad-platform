import { NavLink, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, 
  Users, 
  FileCheck, 
  Building, 
  CreditCard, 
  LineChart, 
  Settings,
  Bell,
  Briefcase,
  Ticket,
  Bot,
  Activity,
  FileText,
  Calendar,
  LogOut
} from "lucide-react";
import { cn } from "../lib/utils";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Students", href: "/students", icon: Users },
  { name: "Applications", href: "/applications", icon: FileText },
  { name: "Documents Review", href: "/documents", icon: FileCheck },
  { name: "Universities", href: "/universities", icon: Building },
  { name: "Programs", href: "/programs", icon: Briefcase },
  { name: "Notifications", href: "/notifications", icon: Bell },
  { name: "Payments Verification", href: "/payments", icon: CreditCard },
  { name: "Appointments", href: "/appointments", icon: Calendar },
  { name: "Support Tickets", href: "/support", icon: Ticket },
  { name: "AI Insights", href: "/ai-insights", icon: Bot },
  { name: "System Monitoring", href: "/monitoring", icon: Activity },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="w-64 h-screen glass-card border-r fixed left-0 top-0 flex flex-col z-40 hidden md:flex bg-white dark:bg-slate-900 shadow-xl">
      <div className="p-6 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-800 to-black flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-black/30">
          U
        </div>
        <div className="flex flex-col">
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-black dark:from-white dark:to-slate-300">
            Urpave
          </span>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest -mt-1">Admin Panel</span>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 scrollbar-hide">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) => cn(
              "flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all duration-200 group",
              isActive 
                ? "bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-white font-medium shadow-sm" 
                : "text-muted-foreground hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-foreground"
            )}
          >
            <item.icon className="w-5 h-5 transition-transform group-hover:scale-110" />
            <span className="text-sm">{item.name}</span>
          </NavLink>
        ))}
      </div>
      
      <div className="p-4 border-t border-border space-y-3">
        <div className="flex items-center space-x-3 px-3 py-2">
          <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 border-2 border-white dark:border-slate-700 overflow-hidden shrink-0 flex items-center justify-center text-xs font-bold">
            {user?.first_name?.charAt(0) || user?.email?.charAt(0).toUpperCase() || "A"}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-foreground truncate">
              {user?.first_name || "Administrator"}
            </span>
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter truncate">
              {user?.role || "Master Access"}
            </span>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-3 py-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all font-bold text-sm"
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
