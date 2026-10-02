import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X, User, LogOut, LayoutDashboard, Settings, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { API_URL } from "../lib/api";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import logo from "@/assets/motiZ.jpg";

const nav = [
  { to: "/browse", label: "Tutorials" },
  { to: "/manuals", label: "Manuals" },
  { to: "/community", label: "Community" },
  { to: "/groups", label: "Groups" },
  { to: "/pricing", label: "Pricing" },
];

export function profileHandle(user: any) {
  const raw = user?.username ?? `${user?.firstname ?? ""}${user?.lastname ?? ""}`;
  return String(raw).toLowerCase().replace(/[^a-z0-9]/g, "") || "me";
}


export function SiteHeader() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const logout = async () => {
    const response = await fetch(`${API_URL}/logout`, {
      method: "POST",
      credentials: "include",
    });

    if (!response.ok) {
      return;
    }

    setUser(null);
    navigate({
      to: "/auth",
      search: {
        mode: "signin",
      },
    });
  };

  useEffect(() => {
    const getUser = async () => {
      try {
        const response = await fetch(`${API_URL}/me`, {
          credentials: "include",
        });

        if (!response.ok) {
          setUser(null);
          return;
        }

        const data = await response.json();
        setUser(data);
      } catch (error) {
        console.error("Failed to check authentication:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    getUser();
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-border/50 bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70 shadow-[0_1px_0_0_rgba(255,255,255,0.04),0_8px_30px_-24px_rgba(0,0,0,0.9)]">
      {/* thin brand accent rail */}
      <div className="h-[3px] w-full bg-gradient-to-r from-primary via-primary/40 to-transparent" />

      <div className="mx-auto flex h-20 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:h-24">
        {/* ---------------- LEFT: brand ---------------- */}
        <Link to="/" className="group flex shrink-0 items-center gap-3.5">
          <div className="relative h-11 w-11 overflow-hidden rounded-xl ring-1 ring-border/70 transition-all duration-300 group-hover:ring-primary/70 lg:h-12 lg:w-12">
            <img src={logo} alt="MotiZ logo" className="h-full w-full object-cover" />
            <span className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-foreground/10" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-2xl leading-none tracking-[0.06em] transition-colors group-hover:text-primary lg:text-[26px]">
              MotiZ
            </span>
            <span className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.34em] text-muted-foreground">
              East Africa
            </span>
          </div>
        </Link>

        {/* ---------------- CENTER: navigation ---------------- */}
        {!loading && user && (
          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-2xl border border-border/60 bg-secondary/40 p-1.5 shadow-sm backdrop-blur-md lg:flex">
            {nav.map((n) => {
              const active = pathname === n.to || pathname.startsWith(n.to + "/");

              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className={`relative rounded-xl px-5 py-2.5 text-[15px] font-semibold transition-all duration-200 ${
                    active
                      ? "bg-primary/12 text-primary shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_28%,transparent)]"
                      : "text-muted-foreground hover:bg-background/70 hover:text-foreground"
                  }`}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* ---------------- RIGHT: account ---------------- */}
        <div className="ml-auto flex items-center gap-3">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="h-12 gap-2.5 rounded-2xl border-border/60 bg-secondary/40 pl-1.5 pr-3 transition-colors hover:border-primary/50 hover:bg-secondary"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
                    {user.firstname[0]?.toUpperCase()}
                  </div>
                  <span className="hidden text-[15px] font-semibold sm:inline">
                    {user.firstname}
                  </span>
                  <ChevronDown className="hidden h-4 w-4 text-muted-foreground sm:inline" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 rounded-2xl p-2 shadow-xl">
                <DropdownMenuLabel className="px-2 py-2.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
                      {user.firstname[0]?.toUpperCase()}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[15px]">{user.firstname}</span>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
                        {user.role}
                      </span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                <DropdownMenuItem asChild>
                  <Link
                    to="/profile/$username"
                    params={{ username: profileHandle(user) }}
                    className="cursor-pointer rounded-xl py-2.5 text-[15px]"
                  >
                    <User className="mr-2 h-4 w-4 text-muted-foreground" /> Profile
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link to="/dashboard" className="cursor-pointer rounded-xl py-2.5 text-[15px]">
                    <LayoutDashboard className="mr-2 h-4 w-4 text-muted-foreground" /> Dashboard
                  </Link>
                </DropdownMenuItem>


                <DropdownMenuItem asChild>
                  <Link to="/settings" className="cursor-pointer rounded-xl py-2.5 text-[15px]">
                    <Settings className="mr-2 h-4 w-4 text-muted-foreground" /> Settings
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={logout}
                  className="cursor-pointer rounded-xl py-2.5 text-[15px] text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button
                asChild
                variant="ghost"
                className="hidden h-12 rounded-xl px-5 text-[15px] font-semibold text-muted-foreground hover:text-foreground sm:inline-flex"
              >
                <Link to="/auth" search={{ mode: "signin" }}>
                  Sign in
                </Link>
              </Button>
              <Button
                asChild
                className="h-12 rounded-xl px-6 text-[15px] font-bold tracking-wide shadow-[0_10px_30px_-12px_color-mix(in_oklab,var(--primary)_80%,transparent)] transition-transform duration-200 hover:-translate-y-0.5"
              >
                <Link to="/auth" search={{ mode: "signup" }}>
                  <User className="h-4 w-4" /> Join free
                </Link>
              </Button>
            </>
          )}

          {user && (
            <button
              onClick={() => setOpen((o) => !o)}
              className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-border/60 bg-secondary/40 text-foreground transition-colors hover:border-primary/50 hover:bg-secondary lg:hidden"
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          )}
        </div>
      </div>

      {open && (
        <div className="border-t border-border/50 bg-background/95 backdrop-blur-xl lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1.5 px-4 py-4 sm:px-6">
            {!loading && user ? (
              <>
                {nav.map((n) => {
                  const active = pathname === n.to || pathname.startsWith(n.to + "/");
                  return (
                    <Link
                      key={n.to}
                      to={n.to}
                      onClick={() => setOpen(false)}
                      className={`flex items-center rounded-xl px-4 py-4 text-base font-semibold transition-colors ${
                        active
                          ? "bg-primary/12 text-primary shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_28%,transparent)]"
                          : "text-foreground hover:bg-secondary"
                      }`}
                    >
                      {n.label}
                    </Link>
                  );
                })}

                <div className="my-1 h-px bg-border/60" />

                <Link
                  to="/profile/$username"
                  params={{ username: profileHandle(user) }}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2 rounded-xl px-4 py-4 text-base font-semibold transition-colors ${
                    pathname.startsWith("/profile")
                      ? "bg-primary/12 text-primary shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_28%,transparent)]"
                      : "text-foreground hover:bg-secondary"
                  }`}
                >
                  <User className="h-4 w-4" /> Profile
                </Link>
              </>
            ) : (

              <>
                <Link
                  to="/auth"
                  search={{ mode: "signin" }}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-4 py-4 text-base font-semibold text-foreground hover:bg-secondary"
                >
                  Sign in
                </Link>

                <Link
                  to="/auth"
                  search={{ mode: "signup" }}
                  onClick={() => setOpen(false)}
                  className="rounded-xl bg-primary px-4 py-4 text-center text-base font-bold text-primary-foreground"
                >
                  Join free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
