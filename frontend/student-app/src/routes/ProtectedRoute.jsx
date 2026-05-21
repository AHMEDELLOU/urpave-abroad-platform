import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Loader2 } from "lucide-react";

/**
 * ProtectedRoute — guards routes that require authentication.
 *
 * Behavior:
 *  - While session is loading from localStorage → show spinner (prevents flash redirect)
 *  - Not authenticated → redirect to /login
 *  - Wrong role → redirect to /login (not to / to avoid leaking route existence)
 *  - Authenticated + correct role → render the child routes
 */
export default function ProtectedRoute({ allowedRoles = ["student"] }) {
  const { user, loading, isAuthenticated } = useAuth();

  // Wait until localStorage session is restored before deciding
  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-blue-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-[#0f3b7f]" />
          <p className="text-sm text-slate-400 font-medium animate-pulse">
            Restoring session…
          </p>
        </div>
      </div>
    );
  }

  // Not logged in at all
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Logged in but wrong role (e.g. admin trying student portal)
  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
