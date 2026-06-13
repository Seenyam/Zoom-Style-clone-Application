import { useCallback, useEffect, useMemo, useState } from "react";
import { http } from "../api/http.js";
import { AuthContext } from "./authContext.js";

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("meetwave_token"));
  const [user, setUser] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(Boolean(token));

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem("meetwave_token", nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const signup = useCallback(
    async (payload) => {
      const { data } = await http.post("/signup", payload);
      persistSession(data.token, data.user);
      return data.user;
    },
    [persistSession]
  );

  const login = useCallback(
    async (payload) => {
      const { data } = await http.post("/login", payload);
      persistSession(data.token, data.user);
      return data.user;
    },
    [persistSession]
  );

  const logout = useCallback(async () => {
    try {
      await http.post("/logout");
    } catch {
      // Client-side token removal is the source of truth for JWT logout.
    } finally {
      localStorage.removeItem("meetwave_token");
      setToken(null);
      setUser(null);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!localStorage.getItem("meetwave_token")) {
      setIsBootstrapping(false);
      return;
    }

    try {
      const { data } = await http.get("/profile");
      setUser(data.user);
    } catch {
      localStorage.removeItem("meetwave_token");
      setToken(null);
      setUser(null);
    } finally {
      setIsBootstrapping(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      isBootstrapping,
      signup,
      login,
      logout,
      refreshProfile
    }),
    [token, user, isBootstrapping, signup, login, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
