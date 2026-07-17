import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageSquare, Eye, CheckCircle2, Search, Plus, Flame } from "lucide-react";
import { threads } from "@/lib/mock-data";
import { ComingSoon } from "../components/ui/coming-soon";
import logo from "@/assets/motiZ.jpg"


export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Community Forum — MotiZ" },
      { name: "description", content: "Mechanic-only Q&A forum. Get help on the weird problems from working mechanics." },
    ],
  }),
  component: Community,
});

function Community() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
        <div className="fixed inset-0 overflow-hidden">
          <ComingSoon
    title="Community Forum"
    description="Connect with mechanics, ask repair questions, create local groups and share your automotive knowledge."
/>
          <div className="pointer-events-none select-none blur-sm">
      <section className="border-b border-border bg-card/40">
          <div className="flex items-end justify-between gap-6">
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-primary">// Mechanic forum</div>
              <h1 className="mt-2 font-display text-5xl">The bay's open.</h1>
              <p className="mt-2 max-w-xl text-muted-foreground">
                Verified mechanics only. Post the weird stuff. Get answers from people who've actually
                been under the hood.
              </p>
            </div>
            <Button size="lg" className="hidden md:inline-flex">
              <Plus className="h-4 w-4" /> New thread
            </Button>
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-[1fr_auto]">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search threads — symptoms, codes, vehicles…" className="h-12 pl-11" />
            </div>
            <div className="flex gap-2">
              {["Hot", "Unanswered", "Solved", "All"].map((f, i) => (
                <button
                  key={f}
                  className={`rounded-md border px-4 text-sm transition ${
                    i === 0
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  {i === 0 && <Flame className="mr-1 inline h-3 w-3" />}
                  {f}
                </button>
              ))}
            </div>
          </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="space-y-3">
          {threads.map((t) => (
            <Link
              key={t.id}
              to="/community"
              className="panel flex flex-col gap-3 rounded-lg p-5 transition hover:border-primary/60 md:flex-row md:items-center"
            >
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-md bg-secondary text-primary">
                {t.solved ? <CheckCircle2 className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {t.solved && (
                    <Badge className="bg-primary/20 text-primary hover:bg-primary/20">SOLVED</Badge>
                  )}
                  <Badge variant="outline">{t.vehicle}</Badge>
                </div>
                <h3 className="mt-1.5 line-clamp-1 font-semibold">{t.title}</h3>
                <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{t.excerpt}</p>
                <div className="mt-2 text-xs text-muted-foreground">
                  by <span className="text-foreground">{t.author}</span> · {t.shop} · {t.lastActivity}
                </div>
              </div>
              <div className="flex gap-6 text-sm md:flex-col md:items-end md:gap-1">
                <div className="flex items-center gap-1 text-primary">
                  <MessageSquare className="h-4 w-4" /> {t.replies}
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Eye className="h-4 w-4" /> {t.views}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
    </div>
    <SiteFooter />
    </div>
    
  );
}
