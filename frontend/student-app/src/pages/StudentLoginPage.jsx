import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Loader2, Mail, Lock, CheckCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const inputClass =
  "w-full pl-11 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-[#0f3b7f] focus:border-[#0f3b7f] outline-none transition-all";

export default function StudentLoginPage() {
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const [success, setSuccess]   = useState(false);

  // If already logged in, redirect immediately
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  async function handleLogin(e) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);
    try {
      const user = await login(email, password);

      // Only students may use this portal
      if (user.role !== "student") {
        setError("Access denied. This portal is for students only.");
        // login() already stored the token — remove it
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        return;
      }

      setSuccess(true);
      // Small delay so the user sees the success state
      setTimeout(() => navigate("/dashboard", { replace: true }), 800);
    } catch (err) {
      // err.message is always a plain string — never [object Object]
      setError(err.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-8 md:p-10">
        <h1 className="text-2xl font-bold text-[#0f3b7f] text-center mb-1">Welcome back</h1>
        <p className="text-center text-sm text-slate-500 mb-8">
          Student login — enter your credentials to continue.
        </p>

        {/* Error banner */}
        {error && !success && (
          <div
            role="alert"
            className="mb-6 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm px-4 py-3 text-center"
          >
            {error}
          </div>
        )}

        {/* Success banner */}
        {success && (
          <div
            role="status"
            className="mb-6 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm px-4 py-3 flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            Login successful! Redirecting to your dashboard…
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4" noValidate>
          {/* Email */}
          <div className="relative">
            <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">
              Email
            </label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-[#0f3b7f] transition-colors" />
              <input
                id="student-email"
                className={inputClass}
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={loading || success}
              />
            </div>
          </div>

          {/* Password */}
          <div className="relative">
            <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">
              Password
            </label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-[#0f3b7f] transition-colors" />
              <input
                id="student-password"
                className={inputClass}
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={loading || success}
              />
            </div>
          </div>

          {/* Forgot password link */}
          <div className="flex justify-end text-sm px-1">
            <Link
              to="/forgot-password"
              className="font-semibold text-[#0f3b7f] hover:text-[#f3811f] transition-colors"
            >
              Forgot password?
            </Link>
          </div>

          {/* Submit */}
          <button
            id="student-login-btn"
            type="submit"
            disabled={loading || success}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#0f3b7f] hover:bg-blue-900 disabled:opacity-60 text-white font-bold py-3.5 px-6 shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Signing in…
              </>
            ) : success ? (
              <>
                <CheckCircle className="w-5 h-5" />
                Signed in!
              </>
            ) : (
              <>
                Sign in
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-slate-500">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-[#0f3b7f] hover:text-[#f3811f] transition-colors"
          >
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
