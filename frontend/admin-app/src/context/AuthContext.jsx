import { createContext, useContext, useState, useEffect } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem("admin_access_token");
      const storedUser = localStorage.getItem("admin_user");

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (err) {
      console.error("[Admin Auth] Failed to restore session:", err);
      localStorage.removeItem("admin_access_token");
      localStorage.removeItem("admin_user");
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    if (!email.trim() || !password) {
      throw new Error("Email and password are required.");
    }

    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim(), password }),
    });

    let data;
    try {
      data = await res.json();
    } catch {
      throw new Error("Server returned an invalid response. Is the API running?");
    }

    if (!res.ok) {
      const message =
        typeof data?.detail === "string"
          ? data.detail
          : Array.isArray(data?.detail)
          ? data.detail.map((d) => d.msg).join(", ")
          : "Invalid email or password";
      throw new Error(message);
    }

    const { access_token, user: userData } = data;

    if (userData.role !== "admin" || email.trim().toLowerCase() !== "admin@urpave.com") {
      throw new Error("Access denied. Admin portal requires seeded admin privileges.");
    }

    localStorage.setItem("admin_access_token", access_token);
    localStorage.setItem("admin_user", JSON.stringify(userData));

    setToken(access_token);
    setUser(userData);

    return userData;
  };

  const logout = () => {
    localStorage.removeItem("admin_access_token");
    localStorage.removeItem("admin_user");
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    isAuthenticated: !!token && !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
