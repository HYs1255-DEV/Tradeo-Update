import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";

export class AccountClosedError extends Error {
  constructor(public readonly closedNote: string) {
    super("This account has been closed by administration.");
    this.name = "AccountClosedError";
  }
}

export class EmailNotVerifiedError extends Error {
  constructor(public readonly email: string) {
    super("Please verify your email address before signing in.");
    this.name = "EmailNotVerifiedError";
  }
}

export class NeedsVerificationError extends Error {
  constructor(public readonly email: string) {
    super("Please check your email to verify your account.");
    this.name = "NeedsVerificationError";
  }
}

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  avatar: string | null;
};

type AuthContextType = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function safeJson(res: Response): Promise<any> {
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("application/json")) return null;
  try { return await res.json(); } catch { return null; }
}

async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const res = await fetch("/api/auth/me", { credentials: "include" });
    if (!res.ok) return null;
    const data = await safeJson(res);
    if (!data) return null;
    return { id: data.id, name: data.name, email: data.email, role: data.role as "user" | "admin", avatar: null };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  useEffect(() => {
    fetchCurrentUser().then((u) => {
      setUser(u);
      setIsLoading(false);
    });
  }, []);

  const login = async (email: string, password: string) => {
    let res: Response;
    try {
      res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
    } catch {
      throw new Error("Unable to reach the server. Please check your connection.");
    }
    const data = await safeJson(res);
    if (!res.ok) {
      if (data?.error === "ACCOUNT_CLOSED") throw new AccountClosedError(data.closedNote ?? "");
      if (data?.error === "EMAIL_NOT_VERIFIED") throw new EmailNotVerifiedError(data.email ?? "");
      throw new Error(data?.error || "Invalid email or password");
    }
    if (!data?.id) throw new Error("Invalid email or password");

    // Clear all cached data from any previous session before setting new user
    queryClient.clear();
    setUser({ id: data.id, name: data.name, email: data.email, role: data.role, avatar: null });
  };

  const register = async (name: string, email: string, password: string) => {
    let res: Response;
    try {
      res = await fetch("/api/auth/register", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
    } catch {
      throw new Error("Unable to reach the server. Please check your connection.");
    }
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data?.error || "Registration failed. Please try again.");
    if (data?.needsVerification) {
      throw new NeedsVerificationError(data.email);
    }
    if (!data?.id) throw new Error("Registration failed. Please try again.");

    queryClient.clear();
    setUser({ id: data.id, name: data.name, email: data.email, role: data.role, avatar: null });
  };

  const refreshUser = async () => {
    const u = await fetchCurrentUser();
    if (u) {
      queryClient.clear();
      setUser(u);
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    // Clear the entire React Query cache so no data leaks to the next session
    queryClient.clear();
    setUser(null);
    setLocation("/login");
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
