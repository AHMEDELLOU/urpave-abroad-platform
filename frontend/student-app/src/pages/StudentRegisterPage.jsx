import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Loader2, CheckCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const inputClass =
  "w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-[#0f3b7f] focus:border-[#0f3b7f] outline-none transition-all";

export default function StudentRegisterPage() {
  const { register, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName]   = useState("");
  const [email, setEmail]         = useState("");
  const [phone, setPhone]         = useState("");
  const [birthday, setBirthday]   = useState("");
  const [password, setPassword]   = useState("");
  const [loading, setLoading]     = useState(false);
  const [success, setSuccess]     = useState(false);
  const [error, setError]         = useState(null);

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      await register({
        email:         email.trim(),
        password,
        first_name:    firstName.trim(),
        last_name:     lastName.trim(),
        phone:         phone.trim(),
        date_of_birth: birthday || null,
      });

      setSuccess(true);
      setTimeout(() => navigate("/dashboard", { replace: true }), 1200);
    } catch (err) {
      // err.message is always a plain string from AuthContext
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-8 md:p-10">
        <h1 className="text-2xl font-bold text-[#0f3b7f] text-center mb-1">
          Create your account
        </h1>
        <p className="text-center text-sm text-slate-500 mb-8">
          Student registration — complete the fields below.
        </p>

        {/* Error */}
        {error && !success && (
          <div
            role="alert"
            className="mb-6 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm px-4 py-3"
          >
            {error}
          </div>
        )}

        {/* Success */}
        {success && (
          <div
            role="status"
            className="mb-6 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm px-4 py-3 flex items-center gap-2"
          >
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            Account created! Redirecting to your dashboard…
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">
                First Name
              </label>
              <input
                className={inputClass}
                type="text"
                autoComplete="given-name"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First name"
                disabled={loading || success}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">
                Last Name
              </label>
              <input
                className={inputClass}
                type="text"
                autoComplete="family-name"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Last name"
                disabled={loading || success}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">
              Email Address
            </label>
            <input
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

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">
              Phone Number
            </label>
            <input
              className={inputClass}
              type="tel"
              autoComplete="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 000 0000"
              disabled={loading || success}
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">
              Birthday
            </label>
            <input
              className={inputClass}
              type="date"
              required
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
              disabled={loading || success}
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">
              Password
            </label>
            <input
              className={inputClass}
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              disabled={loading || success}
            />
          </div>

          <button
            id="student-register-btn"
            type="submit"
            disabled={loading || success}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#0f3b7f] hover:bg-blue-900 disabled:opacity-60 text-white font-bold py-3.5 px-6 shadow-lg transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Creating account…
              </>
            ) : success ? (
              <>
                <CheckCircle className="w-5 h-5" />
                Account created!
              </>
            ) : (
              <>
                Create account
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-[#0f3b7f] hover:text-[#f3811f]">
            Student login
          </Link>
        </p>
      </div>
    </div>
  );
}
