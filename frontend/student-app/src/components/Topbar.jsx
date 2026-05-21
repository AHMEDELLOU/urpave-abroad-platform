import { Bell, Search, Globe, Moon, Sun, ChevronDown, User, LogOut } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";

const LANGUAGES = [
  { code: 'EN', label: 'English' },
  { code: 'FR', label: 'Français' },
  { code: 'RU', label: 'Русский' },
];

const SEARCH_SHORTCUTS = [
  { label: "Dashboard", path: "/dashboard" },
  { label: "Universities", path: "/universities" },
  { label: "Application Status", path: "/status" },
  { label: "My Documents", path: "/documents" },
  { label: "Payment History", path: "/payments" },
  { label: "AI Assistant", path: "/ai-assistant" },
];

export default function Topbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isDark, setIsDark] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [langOpen, setLangOpen] = useState(false);
  const [lang, setLang] = useState("EN");
  
  const searchRef = useRef(null);
  const langRef = useRef(null);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredShortcuts = SEARCH_SHORTCUTS.filter((s) =>
    s.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSearchNavigate = (path) => {
    setSearchQuery("");
    setSearchOpen(false);
    navigate(path);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (filteredShortcuts.length > 0) {
      handleSearchNavigate(filteredShortcuts[0].path);
    }
  };

  return (
    <header className="h-16 glass sticky top-0 z-30 px-6 flex items-center justify-between md:ml-64 shadow-sm border-b border-white/40 dark:border-white/5">
      <div className="flex items-center flex-1">
        <div ref={searchRef} className="relative w-full max-w-md hidden sm:block group">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-blue-500 transition-colors" />
          <form onSubmit={handleSearchSubmit}>
            <input
              type="text"
              placeholder="Search documents, universities, or FAQs..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all placeholder:text-muted-foreground text-foreground backdrop-blur-sm shadow-sm"
            />
          </form>
          {/* Search Results Dropdown */}
          {searchOpen && searchQuery && filteredShortcuts.length > 0 && (
            <div className="absolute top-full mt-2 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden z-50">
              {filteredShortcuts.slice(0, 6).map((s) => (
                <button
                  key={s.path}
                  onClick={() => handleSearchNavigate(s.path)}
                  className="w-full flex items-center space-x-3 px-4 py-2.5 text-sm text-left hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 transition-colors"
                >
                  <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-2 sm:space-x-3">
        {/* Dark mode toggle */}
        <button
          onClick={() => setIsDark(!isDark)}
          aria-label="Toggle dark mode"
          className="p-2.5 text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors flex items-center justify-center shadow-sm border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Language selector */}
        <div ref={langRef} className="relative">
          <button
            onClick={() => setLangOpen(!langOpen)}
            aria-label="Select language"
            className="p-2.5 text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors flex items-center space-x-1 shadow-sm border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
          >
            <Globe className="w-4 h-4" />
            <span className="text-xs font-semibold hidden sm:inline-block tracking-wide uppercase">{lang}</span>
          </button>
          {langOpen && (
            <div className="absolute right-0 top-full mt-2 w-40 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden z-50">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => {
                    setLang(l.code);
                    setLangOpen(false);
                    toast.success(`Language set to ${l.label}`);
                  }}
                  className={`w-full px-4 py-2.5 text-sm text-left flex items-center justify-between hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors ${lang === l.code ? "text-blue-600 font-bold" : "text-slate-700 dark:text-slate-300"
                    }`}
                >
                  <span>{l.label}</span>
                  {lang === l.code && <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-bold uppercase">{l.code}</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications bell */}
        <button
          onClick={() => navigate("/notifications")}
          aria-label="View notifications"
          className="p-2.5 relative text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors shadow-sm border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white dark:ring-slate-900 shadow-sm"></span>
        </button>

        <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-800 mx-1"></div>

        {isAuthenticated ? (
          <div className="relative group">
            <button className="flex items-center space-x-3 pl-1 pr-2 py-1 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all border border-transparent hover:border-slate-200 dark:hover:border-slate-700">
              <div className="w-8 h-8 rounded-full bg-[#0f3b7f] text-white flex items-center justify-center font-bold text-xs shadow-sm ring-2 ring-white dark:ring-slate-900">
                {user?.full_name?.charAt(0) || "S"}
              </div>
              <div className="hidden lg:block text-left">
                <p className="text-xs font-bold text-foreground leading-tight">{user?.full_name?.split(' ')[0] || "Student"}</p>
                <p className="text-[10px] text-muted-foreground leading-tight capitalize">{user?.role || "Student"}</p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
            </button>

            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 translate-y-1 group-hover:translate-y-0 z-50">
              <button
                onClick={() => navigate("/profile")}
                className="w-full flex items-center space-x-3 px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <User className="w-4 h-4" />
                <span>My Profile</span>
              </button>
              <div className="h-[1px] bg-slate-100 dark:bg-slate-800 my-1 mx-2"></div>
              <button
                onClick={() => { logout(); navigate("/login"); }}
                className="w-full flex items-center space-x-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => navigate("/login")}
            className="px-4 py-2 bg-[#0f3b7f] text-white rounded-full text-xs font-bold shadow-md hover:bg-blue-900 transition-colors"
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
}
