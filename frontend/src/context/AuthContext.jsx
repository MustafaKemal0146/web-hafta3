import { createContext, useContext, useEffect, useState } from "react";
import api, { setAuthToken } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("beublog_token") || "");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setAuthToken(token);
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get("/auth/me")
      .then((res) => setUser(res.data.user))
      .catch(() => {
        localStorage.removeItem("beublog_token");
        setToken("");
        setAuthToken("");
      })
      .finally(() => setLoading(false));
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    const nextToken = res.data.token;
    localStorage.setItem("beublog_token", nextToken);
    setAuthToken(nextToken);
    setToken(nextToken);
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (username, email, password) => {
    const res = await api.post("/auth/register", { username, email, password });
    const nextToken = res.data.token;
    localStorage.setItem("beublog_token", nextToken);
    setAuthToken(nextToken);
    setToken(nextToken);
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem("beublog_token");
    setAuthToken("");
    setToken("");
    setUser(null);
  };

  const refreshMe = async () => {
    if (!token) return null;
    const res = await api.get("/auth/me");
    setUser(res.data.user);
    return res.data.user;
  };

  const value = { user, token, loading, login, register, logout, refreshMe };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth AuthProvider icinde kullanilmali");
  }
  return context;
}
