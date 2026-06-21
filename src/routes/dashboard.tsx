import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  LayoutDashboard,
  Upload,
  Star,
  DollarSign,
  Library,
  Users,
  Wrench,
  LogOut,
  ShieldCheck,
  Settings,
} from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — WrenchHub" }] }),
  component: DashboardLayout,
});

function DashboardLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!user) navigate({ to: "/auth", search: { mode: "signin" } });
  }, [user, navigate]);

  if (!user) return null;

  const links =
    user.role === "mechanic"
      ? [
          { to: "/dashboard", icon: LayoutDashboard, label: "Overview" },
          { to: "/dashboard/upload", icon: Upload, label: "Upload" },
          { to: "/dashboard/content", icon: Library, label: "My Content" },
          { to: "/dashboard/reviews", icon: Star, label: "Reviews" },
          { to: "/dashboard/earnings", icon: DollarSign, label: "Earnings" },
        ]
      : user.role === "customer"
        ? [
            { to: "/dashboard", icon: LayoutDashboard, label: "Overview" },
            { to: "/dashboard/library", icon: Library, label: "My Library" },
            { to: "/dashboard/reviews", icon: Star, label: "My Reviews" },
          ]
        : [
            { to: "/dashboard", icon: LayoutDashboard, label: "Overview" },
            { to: "/dashboard/admin", icon: ShieldCheck, label: "Moderation" },
            { to: "/dashboard/content", icon: Library, label: "All Content" },
          ];

  return (
    <div className="flex min-h-screen w-full">
      <aside className="hidden w-64 flex-shrink-0 border-r border-sidebar-border bg-sidebar md:flex md:flex-col">
        <Link to="/" className="flex items-center gap-2.5 border-b border-sidebar-border p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Wrench className="h-5 w-5" strokeWidth={2.5} />
          </div>
          <div className="leading-none">
            <div className="font-display text-lg tracking-wider">WRENCHHUB</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              {user.role} portal
            </div>
          </div>
        </Link>

        <div className="border-b border-sidebar-border p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
              {user.name[0]?.toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{user.name}</div>
              <div className="truncate text-xs text-muted-foreground">{user.shopName || user.email}</div>
            </div>
          </div>
          {user.role === "mechanic" && (
            <Badge className="mt-3 w-full justify-center bg-primary/15 text-primary hover:bg-primary/15">
              <ShieldCheck className="mr-1 h-3 w-3" /> Verified mechanic
            </Badge>
          )}
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {links.map((l) => {
            const active = pathname === l.to;
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
                }`}
              >
                <l.icon className="h-4 w-4" /> {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-sidebar-border p-3">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
          >
            <Settings className="h-4 w-4" /> Back to site
          </Link>
          <button
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border px-6 md:hidden">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Wrench className="h-4 w-4" strokeWidth={2.5} />
            </div>
            <span className="font-display text-lg tracking-wider">WRENCHHUB</span>
          </Link>
          <Button size="sm" variant="ghost" onClick={signOut}>
            <LogOut className="h-4 w-4" />
          </Button>
        </header>
        <main className="flex-1 overflow-auto p-6 md:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export { Users as _ }; // keep import tree clean
