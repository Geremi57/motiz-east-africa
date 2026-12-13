import {
  createFileRoute,
  Link,
  Outlet,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import { useEffect } from "react";

import {
  BookOpen,
  CarFront,
  DollarSign,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  Star,
  Upload,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/community/user-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/auth";
import { LoadingScreen } from "../components/ui/loading-screen";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — MotiZ" }] }),
  component: DashboardLayout,
});

function DashboardLayout() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();

  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  useEffect(() => {
    if (!loading && !user) {
      navigate({
        to: "/auth",
        search: { mode: "signin" },
      });
    }
  }, [loading, user, navigate]);

  async function handleSignOut() {
    try {
      await signOut();
      navigate({
        to: "/auth",
        search: { mode: "signin" },
      });
    } catch (error) {
      console.error("Failed to sign out:", error);
    }
  }

  function isActive(path: string) {
    if (path === "/dashboard") {
      return pathname === "/dashboard" || pathname === "/dashboard/";
    }

    return pathname === path || pathname.startsWith(`${path}/`);
  }

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) return null;

  const links = [
    {
      to: "/dashboard",
      icon: LayoutDashboard,
      label: "Overview",
    },
    ...(user.role === "mechanic"
      ? [
          { to: "/dashboard/upload", icon: Upload, label: "Upload" },
          { to: "/dashboard/content", icon: FileText, label: "My Content" },
          { to: "/dashboard/library", icon: BookOpen, label: "Library" },
          { to: "/dashboard/earnings", icon: DollarSign, label: "Earnings" },
          { to: "/dashboard/reviews", icon: Star, label: "Reviews" },
        ]
      : []),
    ...(user.role === "customer"
      ? [
          { to: "/dashboard/library", icon: BookOpen, label: "Library" },
        ]
      : []),
    ...(user.role === "admin"
      ? [
          { to: "/dashboard/library", icon: BookOpen, label: "Library" },
          { to: "/dashboard/admin", icon: ShieldCheck, label: "Admin" },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* DESKTOP SIDEBAR */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-card lg:flex">
        <Link
          to="/community"
          className="flex h-20 items-center gap-3 border-b border-border px-6"
        >
          <CarFront className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold tracking-tight">MotiZ</span>
        </Link>

        {/* ACCOUNT */}
        <div className="border-b border-border p-4">
          <div className="flex items-center gap-3">
            <UserAvatar
              avatar={user.avatar}
              firstName={user.firstname}
              lastName={user.lastname}
              className="h-10 w-10"
            />

            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">
                {user.firstname} {user.lastname}
              </div>
              <div className="truncate text-xs text-muted-foreground">
                {user.username || user.email}
              </div>
            </div>
          </div>

          {user.role === "mechanic" && (
            <Badge className="mt-3 w-full justify-center bg-primary/15 text-primary hover:bg-primary/15">
              <ShieldCheck className="mr-1 h-3 w-3" />
              Verified mechanic
            </Badge>
          )}
        </div>

        {/* DASHBOARD NAVIGATION */}
        <nav
          aria-label="Dashboard navigation"
          className="flex-1 space-y-2 overflow-y-auto p-4"
        >
          {links.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.to);

            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* ACCOUNT ACTIONS */}
        <div className="space-y-1 border-t border-border p-4">
          <Link
            to="/settings"
            className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition-colors ${
              isActive("/settings")
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            <Settings className="h-5 w-5" />
            Settings
          </Link>

          <button
            onClick={() => void handleSignOut()}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <LogOut className="h-5 w-5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* MOBILE TOP BAR */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur lg:hidden">
        <Link
          to="/community"
          className="flex items-center gap-2 font-bold"
        >
          <CarFront className="h-6 w-6 text-primary" />
          <span className="text-lg">MotiZ</span>
        </Link>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Open profile menu"
              className="rounded-full ring-offset-background transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <UserAvatar
                avatar={user.avatar}
                firstName={user.firstname}
                lastName={user.lastname}
                className="h-9 w-9"
              />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" sideOffset={8} className="w-56">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium">
                  {user.firstname} {user.lastname}
                </p>
                <p className="text-xs text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem asChild>
              <Link to="/community">
                <CarFront className="mr-2 h-4 w-4" />
                Community
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem asChild>
              <Link to="/settings">
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Link>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onSelect={() => void handleSignOut()}
              className="text-destructive focus:text-destructive"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      {/* PAGE CONTENT */}
      <div className="lg:pl-64">
        <main className="min-h-screen overflow-auto p-6 md:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
