import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { MockUser, Role } from "./mock-data";

interface AuthCtx {
  user: MockUser | null;
  signIn: (email: string, role: Role, name?: string, shopName?: string) => void;
  signOut: () => void;
  toggleSubscription: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);
const STORAGE_KEY = "wrenchhub.auth";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MockUser | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
  }, []);

  const persist = (u: MockUser | null) => {
    setUser(u);
    if (u) localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    else localStorage.removeItem(STORAGE_KEY);
  };

  const signIn: AuthCtx["signIn"] = (email, role, name, shopName) => {
    const display = name?.trim() || email.split("@")[0];
    persist({
      id: crypto.randomUUID(),
      name: display,
      email,
      role,
      shopName: role === "mechanic" ? shopName || `${display}'s Garage` : undefined,
      subscribed: role === "customer" ? false : undefined,
    });
  };

  const signOut = () => persist(null);
  const toggleSubscription = () => {
    if (!user) return;
    persist({ ...user, subscribed: !user.subscribed });
  };

  return (
    <Ctx.Provider value={{ user, signIn, signOut, toggleSubscription }}>{children}</Ctx.Provider>
  );
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be inside AuthProvider");
  return v;
}
