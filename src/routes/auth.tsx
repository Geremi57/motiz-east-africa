import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Wrench, User, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import type { Role } from "@/lib/mock-data";
import { z } from "zod";

const searchSchema = z.object({
  mode: z.enum(["signin", "signup"]).catch("signin"),
});

export const Route = createFileRoute("/auth")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Sign in or Join — WrenchHub" },
      { name: "description", content: "Create your mechanic or customer account on WrenchHub." },
    ],
  }),
  component: AuthPage,
});

const roles: { id: Role; label: string; desc: string; icon: typeof User }[] = [
  { id: "customer", label: "I drive a car", desc: "Find fixes, buy manuals, leave reviews.", icon: User },
  { id: "mechanic", label: "I fix cars", desc: "Upload tutorials, sell manuals, build reputation.", icon: Wrench },
  { id: "admin", label: "Platform admin", desc: "Approve mechanics & moderate content.", icon: ShieldCheck },
];

function AuthPage() {
  const { mode } = Route.useSearch();
  const isSignup = mode === "signup";
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<Role>("customer");
  const [form, setForm] = useState({ name: "", email: "", password: "", shopName: "" });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email) return;
    signIn(form.email, role, form.name, form.shopName);
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[1fr_440px]">
        <div className="hidden flex-col justify-center lg:flex">
          <div className="text-xs uppercase tracking-[0.25em] text-primary">// {isSignup ? "Join WrenchHub" : "Welcome back"}</div>
          <h1 className="mt-3 font-display text-6xl leading-[0.95]">
            {isSignup ? (
              <>Pick up the <span className="text-primary">wrench.</span></>
            ) : (
              <>Back in the <span className="text-primary">bay.</span></>
            )}
          </h1>
          <p className="mt-4 max-w-md text-muted-foreground">
            One account for mechanics, drivers and admins. Demo build — no email required, your role
            is saved locally so you can explore every dashboard.
          </p>
          <div className="hazard-stripe mt-8 h-1.5 w-32" />
        </div>

        <form onSubmit={submit} className="panel rounded-xl p-8">
          <div className="flex rounded-md border border-border p-1">
            <Link
              to="/auth"
              search={{ mode: "signin" }}
              className={`flex-1 rounded px-4 py-2 text-center text-sm font-medium transition ${
                !isSignup ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}
            >
              Sign in
            </Link>
            <Link
              to="/auth"
              search={{ mode: "signup" }}
              className={`flex-1 rounded px-4 py-2 text-center text-sm font-medium transition ${
                isSignup ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}
            >
              Create account
            </Link>
          </div>

          {isSignup && (
            <div className="mt-6">
              <Label className="text-xs uppercase tracking-widest text-muted-foreground">
                I am a…
              </Label>
              <div className="mt-2 space-y-2">
                {roles.map((r) => (
                  <button
                    type="button"
                    key={r.id}
                    onClick={() => setRole(r.id)}
                    className={`flex w-full items-center gap-3 rounded-md border p-3 text-left transition ${
                      role === r.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <div className={`flex h-9 w-9 items-center justify-center rounded-md ${role === r.id ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                      <r.icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold">{r.label}</div>
                      <div className="text-xs text-muted-foreground">{r.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 space-y-4">
            {isSignup && (
              <div className="space-y-1.5">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Doe" />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
            </div>
            {isSignup && role === "mechanic" && (
              <div className="space-y-1.5">
                <Label htmlFor="shop">Shop name</Label>
                <Input id="shop" value={form.shopName} onChange={(e) => setForm({ ...form, shopName: e.target.value })} placeholder="e.g. Reed Auto Works" />
              </div>
            )}
          </div>

          <Button type="submit" size="lg" className="mt-6 w-full">
            {isSignup ? "Create account" : "Sign in"}
          </Button>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            Demo build — accounts are stored in your browser only.
          </p>
        </form>
      </div>
      <SiteFooter />
    </div>
  );
}
