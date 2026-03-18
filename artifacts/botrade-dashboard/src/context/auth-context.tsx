import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { useLocation } from "wouter";
import { delay } from "@/lib/fake-data";

type User = { name: string; email: string; role: "user" | "admin"; avatar: string | null; };
type AuthContextType = { user: User | null; isAuthenticated: boolean; isLoading: boolean; login: (email: string, password: string) => Promise<void>; logout: () => void; };

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const stored = localStorage.getItem("tradeo_user");
    if (stored) { try { setUser(JSON.parse(stored)); } catch {} }
    setIsLoading(false);
  }, []);

  const login = async (email: string, _password: string) => {
    setIsLoading(true);
    await delay(800);
    const isAdmin = email.toLowerCase() === "admin@tradeo.io";
    const newUser: User = {
      name: isAdmin ? "Admin" : email.split("@")[0].replace(/\./g, " ").replace(/\b\w/g, l => l.toUpperCase()),
      email,
      role: isAdmin ? "admin" : "user",
      avatar: null,
    };
    if (email === "alex@tradeo.io") newUser.name = "Alex Morgan";
    setUser(newUser);
    localStorage.setItem("tradeo_user", JSON.stringify(newUser));
    setIsLoading(false);
  };

  const logout = () => { setUser(null); localStorage.removeItem("tradeo_user"); setLocation("/login"); };

  return <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
