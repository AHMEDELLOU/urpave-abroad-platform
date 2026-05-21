import { Bell, Search, Globe, Moon, Sun, User, LogOut, ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Topbar() {
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark');
  const [showLanguage, setShowLanguage] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const notifications = [
    { id: 1, title: "New Application", time: "2 mins ago", description: "Ivan Petrov submitted a new enrollment." },
    { id: 2, title: "Payment Verified", time: "1 hour ago", description: "Ahmed Yilmaz payment was successfully audited." },
    { id: 3, title: "System Alert", time: "3 hours ago", description: "Database maintenance scheduled for 02:00 AM." },
  ];

  return (
    <header className="h-16 glass sticky top-0 z-30 px-6 flex items-center justify-between md:ml-64 shadow-sm border-b border-white/40 dark:border-white/5 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
      <div className="flex items-center flex-1">
        <div className="relative w-full max-w-md hidden sm:block group">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-blue-500 transition-colors" />
          <input 
            type="text" 
            placeholder="Search students, applications, or insights..." 
            className="w-full pl-9 pr-4 py-2 text-sm bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all placeholder:text-muted-foreground text-foreground backdrop-blur-sm"
          />
        </div>
      </div>
      
      <div className="flex items-center space-x-2 sm:space-x-3">
        {/* Dark Mode Toggle */}
        <button 
          onClick={() => setIsDark(!isDark)}
          className="p-2.5 text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors flex items-center justify-center shadow-sm border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Language Selector */}
        <div className="relative">
          <button 
            onClick={() => setShowLanguage(!showLanguage)}
            className="p-2.5 text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors flex items-center space-x-1 shadow-sm border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
          >
            <Globe className="w-4 h-4" />
            <span className="text-xs font-semibold hidden sm:inline-block tracking-wide">EN</span>
          </button>
          {showLanguage && (
            <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-border py-1 z-50 overflow-hidden">
              <button className="w-full text-left px-4 py-2 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">English (EN)</button>
              <button className="w-full text-left px-4 py-2 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-slate-400 italic">Russian (RU) - Soon</button>
              <button className="w-full text-left px-4 py-2 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-slate-400 italic">Arabic (AR) - Soon</button>
            </div>
          )}
        </div>
        
        {/* Notifications */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2.5 relative text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors shadow-sm border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white dark:ring-slate-900 shadow-sm animate-pulse"></span>
          </button>
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl border border-border p-4 z-50">
              <div className="flex items-center justify-between mb-4 px-2">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Notifications</h4>
                <button className="text-[10px] font-bold text-blue-500 hover:underline">Mark all read</button>
              </div>
              <div className="space-y-2">
                {notifications.map(n => (
                  <div key={n.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors cursor-pointer border border-transparent hover:border-blue-100">
                    <p className="text-xs font-bold text-foreground">{n.title}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{n.description}</p>
                    <p className="text-[8px] font-bold text-slate-300 uppercase tracking-tighter mt-1">{n.time}</p>
                  </div>
                ))}
              </div>
              <button className="w-full mt-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-[#0f3b7f] transition-colors border-t border-slate-100 dark:border-slate-800">View All Activity</button>
            </div>
          )}
        </div>

        <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-800 mx-1"></div>

        {isAuthenticated ? (
          <div className="relative group">
            <button className="flex items-center space-x-3 pl-1 pr-2 py-1 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all border border-transparent hover:border-slate-200 dark:hover:border-slate-700">
              <div className="w-8 h-8 rounded-full bg-[#0f3b7f] text-white flex items-center justify-center font-bold text-xs shadow-sm ring-2 ring-white dark:ring-slate-900">
                {user?.first_name?.charAt(0) || user?.email?.charAt(0).toUpperCase() || "A"}
              </div>
              <div className="hidden lg:block text-left">
                <p className="text-xs font-bold text-foreground leading-tight truncate max-w-[80px]">{user?.first_name || "Admin"}</p>
                <p className="text-[10px] text-muted-foreground leading-tight uppercase tracking-tighter font-bold">{user?.role || "Manager"}</p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground group-hover:rotate-180 transition-transform" />
            </button>
            
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl border border-border py-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 translate-y-1 group-hover:translate-y-0 z-50 overflow-hidden">
              <div className="px-6 py-2 mb-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Signed in as</p>
                <p className="text-xs font-bold text-foreground truncate">{user?.email}</p>
              </div>
              <div className="h-[1px] bg-slate-100 dark:bg-slate-800 mb-2"></div>
              <button 
                onClick={() => navigate("/settings")}
                className="w-full flex items-center space-x-3 px-6 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <User className="w-4 h-4" />
                <span>Account Settings</span>
              </button>
              <button 
                onClick={() => { logout(); navigate("/login"); }}
                className="w-full flex items-center space-x-3 px-6 py-3 text-xs font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Terminate Session</span>
              </button>
            </div>
          </div>
        ) : (
          <button 
            onClick={() => navigate("/login")}
            className="px-6 py-2.5 bg-[#0f3b7f] text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:opacity-90 transition-all active:scale-95"
          >
            Admin Sign In
          </button>
        )}
      </div>
    </header>
  );
}
