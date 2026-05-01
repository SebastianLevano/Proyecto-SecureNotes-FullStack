import { useEffect, useMemo, useState } from "react";
import { api } from "../services/api";
import type { AuthResponse, User } from "../types";
import { AuthContext, type LoginInput, type RegisterInput } from "./authContextValue";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await api.get<{ user: User }>("/auth/me");
        setUser(data.user);
      } catch {
        localStorage.removeItem("token");
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  async function register(input: RegisterInput) {
    const { data } = await api.post<AuthResponse>("/auth/register", input);
    localStorage.setItem("token", data.token);
    setUser(data.user);
  }

  async function login(input: LoginInput) {
    const { data } = await api.post<AuthResponse>("/auth/login", input);
    localStorage.setItem("token", data.token);
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem("token");
    setUser(null);
  }

  const value = useMemo(
    () => ({ user, loading, register, login, logout }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
