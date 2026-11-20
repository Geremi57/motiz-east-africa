
import type { ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Compass,
  Users,
  BookOpen,
  Settings,
  LogOut,
  CarFront,
  Home,
  MessageCircle,
} from "lucide-react";
import { useAuth } from "@/lib/auth";

interface PlatformLayoutProps {
  children: ReactNode;
}

const navigation = [
  { label: "Community", to: "/community", icon: Home },
  { label: "Discover", to: "/browse", icon: Compass },
  { label: "Groups", to: "/groups", icon: Users },
  { label: "Messages", to: "/messages", icon: MessageCircle },
  { label: "Manuals", to: "/manuals", icon: BookOpen },
  { label: "Settings", to: "/settings", icon: Settings },
] as const;

export function PlatformLayout({ children }: PlatformLayoutProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  async function handleSignOut() {
    try {
      await signOut();
      navigate({ to: "/" });
    } catch (error) {
      console.error("Failed to sign out:", error);
    }
  }

  function isActive(path: string) {
    return pathname === path || pathname.startsWith(`${path}/`);
  }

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

        <nav aria-label="Primary navigation" className="flex-1 space-y-2 p-4">
          {navigation.map((item) => {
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

        <div className="border-t border-border p-4">
          <div className="mb-4 truncate px-2 text-sm font-medium">
            {user?.firstname ?? "MotiZ member"}
          </div>

          <button
            onClick={handleSignOut}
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

        <button
          onClick={handleSignOut}
          aria-label="Sign out"
          title="Sign out"
          className="rounded-full p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </header>

      {/* PAGE CONTENT */}
      <div className="lg:pl-64">
        <main className="min-h-screen pb-28 lg:pb-0">
          {children}
        </main>
      </div>

      {/* FLOATING MOBILE NAVIGATION */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-4 right-4 z-50 flex items-center justify-around rounded-2xl border border-primary/70 bg-card/95 px-1.5 py-3 shadow-xl lg:hidden"
      >
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.to);

          return (
            <Link
              key={item.to}
              to={item.to}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              title={item.label}
              className={`flex h-11 min-w-11 max-w-14 flex-1 items-center justify-center rounded-xl transition-colors ${
                active
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <Icon className="h-6 w-6" />
              <span className="sr-only">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
