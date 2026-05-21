import { createContext, useContext, useState, useEffect } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // 1. Restore session from localStorage on mount
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem("access_token");
      const storedUser = localStorage.getItem("user");

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (err) {
      console.error("[Auth] Failed to restore session:", err);
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. Login — calls POST /api/auth/login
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

    // Persist to localStorage
    localStorage.setItem("access_token", access_token);
    localStorage.setItem("user", JSON.stringify(userData));

    setToken(access_token);
    setUser(userData);

    return userData;
  };

  // 3. Register — calls POST /api/auth/register
  const register = async (payload) => {
    const { email, password, first_name, last_name, phone, date_of_birth } = payload;
    
    if (!email || !email.trim() || !password || !first_name || !first_name.trim() || !last_name || !last_name.trim() || !phone || !phone.trim()) {
      throw new Error("Missing required fields for registration.");
    }

    const res = await fetch(`${API_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.trim(),
        password,
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        phone: phone.trim(),
        date_of_birth: date_of_birth || null,
        role: "student"
      }),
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
          : "Registration failed";
      throw new Error(message);
    }

    const { access_token, user: userData } = data;

    localStorage.setItem("access_token", access_token);
    localStorage.setItem("user", JSON.stringify(userData));

    setToken(access_token);
    setUser(userData);

    return userData;
  };

  // 4. Logout — clears state and localStorage
  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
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
