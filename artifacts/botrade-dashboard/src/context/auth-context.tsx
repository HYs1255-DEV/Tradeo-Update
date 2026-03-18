import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { useLocation } from "wouter";
import { delay } from "@/lib/fake-data";

type User = {
  name: string;
  email: string;
  role: "user" | "admin";
  avatar: string | null;
};

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Check local storage for persisted session
    const stored = localStorage.getItem("tradeo_user");
    if (stored) {
      setUser(JSON.parse(stored));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    await delay(800); // Simulate API call
    
    // Determine role based on email simply for demo purposes
    const role = email.toLowerCase().includes("admin") ? "admin" : "user";
    
    const newUser: User = {
      name: email.split("@")[0].replace(/\./g, " ").replace(/\b\w/g, l => l.toUpperCase()),
      email,
      role,
      avatar: null,
    };
    
    // Hardcode a default name for the demo if it's the default testing account
    if (email === "alex@tradeo.io") newUser.name = "Alex Morgan";
    
    setUser(newUser);
    localStorage.setItem("tradeo_user", JSON.stringify(newUser));
    setIsLoading(false);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("tradeo_user");
    setLocation("/login");
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
