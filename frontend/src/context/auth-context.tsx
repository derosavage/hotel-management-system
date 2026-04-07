import {
  createContext,
  useEffect,
  useState,
  type PropsWithChildren
} from "react";
import { api } from "../api/client";
import type { User } from "../types";

type AuthContextValue = {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { fullName: string; email: string; phone?: string; password: string }) => Promise<void>;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("hotel_token"));

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }

    api<User>("/auth/me")
      .then(setUser)
      .catch(() => {
        localStorage.removeItem("hotel_token");
        setToken(null);
      });
  }, [token]);

  async function login(email: string, password: string) {
    const result = await api<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    localStorage.setItem("hotel_token", result.token);
    setToken(result.token);
    setUser(result.user);
  }

  async function register(payload: { fullName: string; email: string; phone?: string; password: string }) {
    const result = await api<{ token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    localStorage.setItem("hotel_token", result.token);
    setToken(result.token);
    setUser(result.user);
  }

  function logout() {
    localStorage.removeItem("hotel_token");
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
