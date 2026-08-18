import { Link, useRouterState } from "@tanstack/react-router";
import { Wrench, Menu, X, User, LogOut, LayoutDashboard,   Settings,
 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { API_URL } from "../lib/api";

// import { useAuth } from "@/lib/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import logo from "@/assets/motiZ.jpg"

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
  // const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

const logout = async() => {
  const response = await fetch(`${API_URL}/logout`, {
    method: "POST",
    credentials: "include",
  })

  if (!response.ok) {
    return;
  }

  setUser(null)
  navigate({

    to: "/auth",
    search: {
      mode: "signin",
    },
  })
}

  useEffect(() => {
  const getUser = async () => {
    const response = await fetch(`${API_URL}/me`, {
      credentials: "include",
    });

   if (!response.ok) {
  setUser(null);
  setLoading(false);
  return;
}

    const data = await response.json();

    setUser(data);
    setLoading(false);
  };

  getUser();
}, []);


  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md text-primary-foreground">
            {/* <Wrench className="h-5 w-5" strokeWidth={2.5} /> */}
            <img src={logo} alt="logo" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-xl  tracking-wider">MotiZ</span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              East Africa
            </span>
          </div>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex">
          {nav.map((n) => {
            const active = pathname === n.to || pathname.startsWith(n.to + "/");
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                    {user.firstname[0]?.toUpperCase()}
                  </div>
                  <span className="hidden sm:inline">{user.firstname}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span>{user.firstname}</span>
                    <span className="text-xs font-normal uppercase tracking-wider text-primary">
                      {user.role}
                    </span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />


                <DropdownMenuItem asChild>
                  <Link to="/dashboard" className="cursor-pointer">
                    <LayoutDashboard className="mr-2 h-4 w-4"/>Dashboard
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem onClick={logout} className="cursor-pointer">
                  <LogOut  className="mr-2 h-4 w-4"/>Sign out
                </DropdownMenuItem>

                  <DropdownMenuItem asChild>
                  <Link to="/settings" className="cursor-pointer">
                    <Settings  className="h-4 w-4"/> Settings
                  </Link>
                </DropdownMenuItem> 

              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/auth" search={{ mode: "signin" }}>
                  Sign in
                </Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/auth" search={{ mode: "signup" }}>
                  <User className="h-4 w-4" /> Join free
                </Link>
              </Button>
            </>
          )}

          <button
            onClick={() => setOpen((o) => !o)}
            className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-md border border-border text-foreground md:hidden"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col px-4 py-3">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary"
              >
                {n.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
