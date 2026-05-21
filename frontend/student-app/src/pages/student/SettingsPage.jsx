import { useState } from "react";
import { Bell, Lock, Globe, Shield, CreditCard, ChevronRight, LogOut, Loader2, X, Eye, EyeOff, Check } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";

export default function SettingsPage() {
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [show2FAInfo, setShow2FAInfo] = useState(false);
  const navigate = useNavigate();

  async function handleLogout() {
    setLogoutLoading(true);
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login");
    } catch (err) {
      console.error("Logout error:", err);
      toast.error("Sign out failed. Please try again.");
    } finally {
      setLogoutLoading(false);
    }
  }

  const sections = [
    {
      title: "Account & Security",
      icon: Shield,
      items: [
        {
          label: "Change Password",
          icon: Lock,
          action: () => setShowPasswordModal(true),
        },
        {
          label: "Two-Factor Authentication",
          icon: Shield,
          action: () => setShow2FAInfo(true),
          badge: "Off",
        },
        {
          label: "Login History",
          icon: ChevronRight,
          action: () => toast.info("Login history feature coming soon."),
        },
      ],
    },
    {
      title: "Preferences",
      icon: Globe,
      items: [
        {
          label: "Notifications",
          icon: Bell,
          action: () => navigate("/notifications"),
        },
        {
          label: "Language",
          icon: Globe,
          action: () => toast.info("Language settings are available in the top bar."),
          badge: "English",
        },
        {
          label: "Payment Methods",
          icon: CreditCard,
          action: () => navigate("/payments"),
          badge: "USD",
        },
      ],
    },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Settings</h1>
      </div>

      <div className="space-y-6">
        {sections.map((section, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-50 dark:border-slate-800 flex items-center gap-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-900/30 text-[#0f3b7f] dark:text-blue-400 rounded-xl">
                <section.icon className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-slate-800 dark:text-slate-200">{section.title}</h2>
            </div>
            <div className="divide-y divide-slate-50 dark:divide-slate-800">
              {section.items.map((item, i) => (
                <button
                  key={i}
                  onClick={item.action}
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
                >
                  <div className="flex items-center gap-4">
                    <item.icon className="w-5 h-5 text-slate-400 group-hover:text-[#0f3b7f] dark:group-hover:text-blue-400 transition-colors" />
                    <span className="text-slate-600 dark:text-slate-300 font-medium">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {item.badge && (
                      <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-bold rounded-md uppercase tracking-wider">
                        {item.badge}
                      </span>
                    )}
                    <ChevronRight className="w-5 h-5 text-slate-300 dark:text-slate-600 group-hover:text-blue-500 transition-colors" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Sign Out */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
          <button
            onClick={handleLogout}
            disabled={logoutLoading}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors group text-red-600"
          >
            <div className="flex items-center gap-4">
              {logoutLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <LogOut className="w-5 h-5" />
              )}
              <span className="font-bold">{logoutLoading ? "Signing out..." : "Sign Out"}</span>
            </div>
            <ChevronRight className="w-5 h-5 text-red-200 group-hover:text-red-400 transition-colors" />
          </button>
        </div>
      </div>

      {/* Change Password Modal */}
      <AnimatePresence>
        {showPasswordModal && (
          <ChangePasswordModal onClose={() => setShowPasswordModal(false)} />
        )}
      </AnimatePresence>

      {/* 2FA Info Modal */}
      <AnimatePresence>
        {show2FAInfo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl max-w-md w-full p-8 border border-slate-100 dark:border-slate-800"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Two-Factor Authentication</h2>
                <button
                  onClick={() => setShow2FAInfo(false)}
                  className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 mb-6">
                <p className="text-sm text-blue-700 dark:text-blue-300 leading-relaxed">
                  Two-factor authentication adds an extra layer of security to your account. When enabled, you'll need both your password and a verification code to sign in.
                </p>
              </div>
              <button
                onClick={() => {
                  setShow2FAInfo(false);
                  toast.success("2FA setup initiated", { description: "Check your email for setup instructions." });
                }}
                className="w-full py-3 bg-[#0f3b7f] text-white rounded-2xl font-bold hover:bg-blue-900 transition-all shadow-lg"
              >
                Enable 2FA
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ChangePasswordModal({ onClose }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (next.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (next !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const { error: updateErr } = await supabase.auth.updateUser({ password: next });
      if (updateErr) throw updateErr;
      setSuccess(true);
      toast.success("Password updated successfully!");
      setTimeout(onClose, 1500);
    } catch (err) {
      setError(err.message || "Failed to update password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl max-w-md w-full p-8 border border-slate-100 dark:border-slate-800"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Change Password</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {success ? (
          <div className="flex flex-col items-center py-8">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
              <Check className="w-8 h-8 text-emerald-600" />
            </div>
            <p className="text-lg font-bold text-emerald-700">Password Updated!</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-700 text-sm rounded-xl">
                {error}
              </div>
            )}

            <PasswordField
              label="Current Password"
              value={current}
              onChange={setCurrent}
              show={showCurrent}
              onToggle={() => setShowCurrent(!showCurrent)}
              autoComplete="current-password"
            />
            <PasswordField
              label="New Password"
              value={next}
              onChange={setNext}
              show={showNext}
              onToggle={() => setShowNext(!showNext)}
              autoComplete="new-password"
              hint="At least 8 characters"
            />
            <PasswordField
              label="Confirm New Password"
              value={confirm}
              onChange={setConfirm}
              show={showNext}
              onToggle={() => setShowNext(!showNext)}
              autoComplete="new-password"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#0f3b7f] text-white rounded-2xl font-bold hover:bg-blue-900 transition-all shadow-lg disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
            >
              {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Updating...</> : "Update Password"}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}

function PasswordField({ label, value, onChange, show, onToggle, autoComplete, hint }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{label}</label>
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          required
          className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#0f3b7f] focus:border-[#0f3b7f] outline-none transition-all pr-12"
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
