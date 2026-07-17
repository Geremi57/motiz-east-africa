import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Star, BookOpen, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { manuals } from "@/lib/mock-data";
import { useState } from "react";
import { ComingSoon } from "../components/ui/coming-soon";

export const Route = createFileRoute("/manuals")({
  head: () => ({
    meta: [
      { title: "Service Manuals — WrenchHub" },
      { name: "description", content: "Buy verified service and repair manuals from real mechanics. Lifetime access or subscribe for full library." },
    ],
  }),
  component: ManualsPage,
});

function ManualsPage() {
  const [q, setQ] = useState("");
  const filtered = manuals.filter((m) =>
    !q || [m.title, m.vehicle, m.category].join(" ").toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div className="min-h-screen">
      <SiteHeader />
              <div className="fixed inset-0 overflow-hidden">
                <ComingSoon
          title="Manuals"
          description="Connect with mechanics, ask repair questions, create local groups and share your automotive knowledge."
      />
                <div className="pointer-events-none select-none blur-sm">
      <section className="border-b border-border bg-card/40">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <div className="text-xs uppercase tracking-[0.25em] text-primary">// Library</div>
          <h1 className="mt-2 font-display text-5xl">Service & repair manuals</h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Authored and verified by working mechanics. Buy a single PDF, or subscribe for unlimited access.
          </p>
          <div className="relative mt-6 max-w-xl">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by vehicle or model…" className="h-12 pl-11" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((m) => (
            <Link
              key={m.id}
              to="/manuals/$id"
              params={{ id: m.id }}
              className="panel group flex flex-col overflow-hidden rounded-lg transition hover:border-primary/60"
            >
              <div className="relative aspect-[3/4] overflow-hidden">
                <img src={m.cover} alt={m.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <Badge className="absolute left-3 top-3 bg-primary text-primary-foreground">{m.category}</Badge>
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="font-display text-2xl leading-tight text-white">{m.vehicle}</div>
                  <div className="text-xs text-white/70">{m.year}</div>
                </div>
              </div>
              <div className="flex items-center justify-between p-4">
                <div>
                  <div className="font-display text-2xl text-primary">${m.price}</div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <BookOpen className="h-3 w-3" /> {m.pages} pages
                  </div>
                </div>
                <div className="text-right text-xs">
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-primary text-primary" /> {m.rating}
                  </div>
                  <div className="text-muted-foreground">{m.reviews} reviews</div>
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
