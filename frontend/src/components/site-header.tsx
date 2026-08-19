import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X, User, LogOut, LayoutDashboard, Settings } from "lucide-react";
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
  { to: "/pricing", label: "Pricing" },
];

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
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        {/* Brand */}
        <Link to="/" className="group flex shrink-0 items-center gap-3">
          <div className="relative h-9 w-9 overflow-hidden rounded-lg ring-1 ring-border/70 transition-all duration-200 group-hover:ring-primary/60">
            <img src={logo} alt="MotiZ logo" className="h-full w-full object-cover" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-xl tracking-wider transition-colors group-hover:text-primary">
              MotiZ
            </span>
            <span className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.28em] text-muted-foreground">
              East Africa
            </span>
          </div>
        </Link>

        {/* Primary nav */}
        {!loading && user && (
          <>
            <div className="mx-1 hidden h-6 w-px bg-border/70 md:block" />
            <nav className="hidden items-center gap-0.5 md:flex">
              {nav.map((n) => {
                const active = pathname === n.to || pathname.startsWith(n.to + "/");

                return (
                  <Link
                    key={n.to}
                    to={n.to}
                    className={`relative rounded-md px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                      active
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {n.label}
                    <span
                      className={`pointer-events-none absolute inset-x-3 -bottom-[3px] h-[2px] rounded-full bg-primary transition-all duration-200 ${
                        active ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  </Link>
                );
              })}
            </nav>
          </>
        )}

        {/* Account controls */}
        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 gap-2 rounded-full border-border/70 pl-1 pr-3 transition-colors hover:border-primary/50"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                    {user.firstname[0]?.toUpperCase()}
                  </div>
                  <span className="hidden text-sm font-medium sm:inline">{user.firstname}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60 rounded-xl p-1.5 shadow-lg">
                <DropdownMenuLabel className="px-2 py-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                      {user.firstname[0]?.toUpperCase()}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm">{user.firstname}</span>
                      <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-primary">
                        {user.role}
                      </span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                <DropdownMenuItem asChild>
                  <Link to="/dashboard" className="cursor-pointer rounded-md py-2">
                    <LayoutDashboard className="mr-2 h-4 w-4 text-muted-foreground" /> Dashboard
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link to="/settings" className="cursor-pointer rounded-md py-2">
                    <Settings className="mr-2 h-4 w-4 text-muted-foreground" /> Settings
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={logout}
                  className="cursor-pointer rounded-md py-2 text-destructive focus:text-destructive"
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
                size="sm"
                className="hidden h-9 px-3 text-muted-foreground hover:text-foreground sm:inline-flex"
              >
                <Link to="/auth" search={{ mode: "signin" }}>
                  Sign in
                </Link>
              </Button>
              <Button asChild size="sm" className="h-9 rounded-full px-4 shadow-sm">
                <Link to="/auth" search={{ mode: "signup" }}>
                  <User className="h-4 w-4" /> Join free
                </Link>
              </Button>
            </>
          )}

          {user && (
            <button
              onClick={() => setOpen((o) => !o)}
              className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border/70 text-foreground transition-colors hover:border-primary/50 hover:bg-secondary md:hidden"
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>

      {open && (
        <div className="border-t border-border/60 bg-background/95 backdrop-blur-xl md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3 sm:px-6">
            {!loading && user ? (
              nav.map((n) => {
                const active = pathname === n.to || pathname.startsWith(n.to + "/");
                return (
                  <Link
                    key={n.to}
                    to={n.to}
                    onClick={() => setOpen(false)}
                    className={`rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                      active
                        ? "bg-secondary text-primary"
                        : "text-foreground hover:bg-secondary"
                    }`}
                  >
                    {n.label}
                  </Link>
                );
              })
            ) : (
              <>
                <Link
                  to="/auth"
                  search={{ mode: "signin" }}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-foreground hover:bg-secondary"
                >
                  Sign in
                </Link>

                <Link
                  to="/auth"
                  search={{ mode: "signup" }}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-foreground hover:bg-secondary"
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
