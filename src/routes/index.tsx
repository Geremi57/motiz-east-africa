import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Play,
  BookOpen,
  Users,
  Star,
  ShieldCheck,
  Wrench,
  DollarSign,
  Upload,
  MessageSquare,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import heroImg from "@/assets/hero-garage.jpg";
import { tutorials, manuals, reviews, stats } from "@/lib/mock-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WrenchHub — Real Mechanics, Real Fixes" },
      {
        name: "description",
        content:
          "Search car problems, watch video tutorials from real mechanics, buy verified service manuals.",
      },
      { property: "og:title", content: "WrenchHub — Real Mechanics, Real Fixes" },
      { property: "og:image", content: "/og-home.jpg" },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <Hero />
      <StatsBar />
      <PopularTutorials />
      <HowItWorks />
      <ManualsPreview />
      <CommunityBlock />
      <Testimonials />
      <ForMechanicsCTA />
      <SiteFooter />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="absolute inset-0">
        <img
          src={heroImg}
          alt="Mechanic working on engine in garage"
          width={1920}
          height={1080}
          className="h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/70 to-background" />
        <div className="grid-bg absolute inset-0 opacity-40" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-20 md:pb-32 md:pt-28">
        <div className="max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-medium uppercase tracking-widest text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            2,840 mechanics online
          </div>
          <h1 className="font-display text-5xl leading-[0.95] tracking-tight md:text-7xl">
            Your car is{" "}
            <span className="text-primary">making a noise.</span>
            <br />
            <span className="text-muted-foreground">A real mechanic has the fix.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Search by problem, vehicle or code. Watch step-by-step videos from working
            mechanics. Buy verified service manuals. Skip the dealership.
          </p>

          <form className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                placeholder="e.g. P0420 Honda Civic, brake squeal, oil leak…"
                className="h-14 w-full rounded-md border border-input bg-card pl-11 pr-4 text-base outline-none ring-primary/40 focus:ring-2"
              />
            </div>
            <Button asChild size="lg" className="h-14 px-8 text-base">
              <Link to="/browse">Find a fix</Link>
            </Button>
          </form>

          <div className="mt-6 flex flex-wrap gap-2 text-xs">
            <span className="text-muted-foreground">Trending:</span>
            {["P0420 Code", "Brake squeal", "Won't start", "BMW N54", "Head gasket"].map(
              (t) => (
                <Link
                  key={t}
                  to="/browse"
                  className="rounded-full border border-border bg-card px-3 py-1 hover:border-primary hover:text-primary"
                >
                  {t}
                </Link>
              ),
            )}
          </div>
        </div>
      </div>
      <div className="hazard-stripe absolute bottom-0 left-0 right-0 h-1.5" />
    </section>
  );
}

function StatsBar() {
  const items = [
    { label: "Verified Mechanics", value: stats.mechanics.toLocaleString(), icon: Wrench },
    { label: "Video Tutorials", value: stats.tutorials.toLocaleString(), icon: Play },
    { label: "Service Manuals", value: stats.manuals.toLocaleString(), icon: BookOpen },
    { label: "Problems Solved", value: stats.problemsSolved.toLocaleString(), icon: CheckCircle2 },
  ];
  return (
    <section className="border-b border-border bg-card/30">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px bg-border md:grid-cols-4">
        {items.map((s) => (
          <div key={s.label} className="bg-background p-6">
            <s.icon className="h-5 w-5 text-primary" />
            <div className="mt-3 font-display text-3xl md:text-4xl">{s.value}</div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">
              {s.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function PopularTutorials() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.25em] text-primary">// Popular</div>
          <h2 className="mt-2 font-display text-4xl md:text-5xl">This week's top fixes</h2>
        </div>
        <Button asChild variant="ghost" className="hidden md:inline-flex">
          <Link to="/browse">
            All tutorials <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {tutorials.slice(0, 6).map((t) => (
          <TutorialCard key={t.id} t={t} />
        ))}
      </div>
    </section>
  );
}

export function TutorialCard({ t }: { t: (typeof tutorials)[number] }) {
  return (
    <Link
      to="/tutorials/$id"
      params={{ id: t.id }}
      className="panel group flex flex-col overflow-hidden rounded-lg transition hover:border-primary/60"
    >
      <div className="relative aspect-video overflow-hidden bg-secondary">
        <img
          src={t.thumbnail}
          alt={t.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent" />
        <div className="absolute left-3 top-3 flex gap-2">
          <Badge className="bg-background/80 text-foreground backdrop-blur">{t.difficulty}</Badge>
          {t.premium && (
            <Badge className="bg-primary text-primary-foreground">PRO</Badge>
          )}
        </div>
        <div className="absolute bottom-3 right-3 rounded bg-background/80 px-2 py-0.5 font-mono text-xs backdrop-blur">
          {t.duration}
        </div>
        <div className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow">
            <Play className="h-6 w-6 fill-current" />
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="text-xs uppercase tracking-wider text-primary">{t.vehicle}</div>
        <h3 className="mt-1.5 line-clamp-2 text-base font-semibold leading-snug group-hover:text-primary">
          {t.title}
        </h3>
        <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted-foreground">
          <span>by {t.mechanic}</span>
          <span className="flex items-center gap-1">
            <Star className="h-3 w-3 fill-primary text-primary" />
            {t.rating} · {t.views.toLocaleString()} views
          </span>
        </div>
      </div>
    </Link>
  );
}

function HowItWorks() {
  const steps = [
    {
      icon: Search,
      title: "Search the problem",
      body: "Type the symptom, error code or vehicle. Get matched with verified fixes in seconds.",
    },
    {
      icon: Play,
      title: "Watch the fix",
      body: "Step-by-step video from a real working mechanic, with torque specs and parts lists.",
    },
    {
      icon: BookOpen,
      title: "Grab the manual",
      body: "Need the full service manual? Subscribe or buy individual PDFs from the mechanic.",
    },
    {
      icon: MessageSquare,
      title: "Ask the community",
      body: "Stuck? Post in the mechanic-only forum. Real wrench-turners answer fast.",
    },
  ];
  return (
    <section className="border-y border-border bg-card/30 py-20">
      <div className="mx-auto max-w-7xl px-4">
        <div className="text-xs uppercase tracking-[0.25em] text-primary">// How it works</div>
        <h2 className="mt-2 max-w-2xl font-display text-4xl md:text-5xl">
          From symptom to solved, four steps.
        </h2>
        <div className="mt-12 grid gap-6 md:grid-cols-4">
          {steps.map((s, i) => (
            <div key={s.title} className="panel rounded-lg p-6">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <s.icon className="h-5 w-5" />
                </div>
                <span className="font-mono text-xs text-muted-foreground">
                  0{i + 1}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ManualsPreview() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.25em] text-primary">// Library</div>
          <h2 className="mt-2 font-display text-4xl md:text-5xl">Service manuals you can trust</h2>
        </div>
        <Button asChild variant="ghost">
          <Link to="/manuals">
            Browse manuals <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </div>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {manuals.map((m) => (
          <Link
            key={m.id}
            to="/manuals/$id"
            params={{ id: m.id }}
            className="panel group flex flex-col overflow-hidden rounded-lg transition hover:border-primary/60"
          >
            <div className="relative aspect-[3/4] overflow-hidden bg-secondary">
              <img
                src={m.cover}
                alt={m.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <Badge className="bg-primary text-primary-foreground">{m.category}</Badge>
                <div className="mt-2 font-display text-xl leading-tight text-white">
                  {m.vehicle}
                </div>
                <div className="text-xs text-white/70">{m.year}</div>
              </div>
            </div>
            <div className="flex items-center justify-between p-4">
              <div>
                <div className="font-display text-2xl text-primary">${m.price}</div>
                <div className="text-xs text-muted-foreground">{m.pages} pages</div>
              </div>
              <div className="text-right text-xs">
                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3 fill-primary text-primary" /> {m.rating}
                </div>
                <div className="text-muted-foreground">{m.downloads.toLocaleString()} dl</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function CommunityBlock() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20">
      <div className="panel grid gap-10 overflow-hidden rounded-lg p-8 md:grid-cols-2 md:p-12">
        <div>
          <div className="text-xs uppercase tracking-[0.25em] text-primary">// Mechanics only</div>
          <h2 className="mt-2 font-display text-4xl md:text-5xl">
            A trade forum that's actually useful.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Verified mechanics help each other through the weird stuff — intermittent codes,
            phantom drains, OEM updates that broke half the lot. No "have you tried turning it off
            and on again" energy.
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link to="/community">
              <Users className="h-4 w-4" /> Visit the forum
            </Link>
          </Button>
        </div>
        <div className="space-y-3">
          {[
            "Audi B8 S4 random misfire only when cold",
            "Stuck oxygen sensor on rusted exhaust",
            "CVT shudder at 45 mph — flush or replace?",
          ].map((q, i) => (
            <div
              key={q}
              className="flex items-start gap-4 rounded-md border border-border bg-background p-4"
            >
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium">{q}</div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {6 + i * 4} replies · last activity 12m ago
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20">
      <div className="text-xs uppercase tracking-[0.25em] text-primary">// Reputation</div>
      <h2 className="mt-2 max-w-2xl font-display text-4xl md:text-5xl">
        Reviews build your shop. We just show them off.
      </h2>
      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {reviews.map((r) => (
          <div key={r.id} className="panel flex flex-col rounded-lg p-5">
            <div className="flex items-center gap-1 text-primary">
              {Array.from({ length: r.rating }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <p className="mt-3 text-sm leading-relaxed">"{r.body}"</p>
            <div className="mt-auto pt-4 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">{r.author}</span> · {r.role} · for{" "}
              <span className="text-primary">{r.target}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ForMechanicsCTA() {
  return (
    <section className="relative mx-auto max-w-7xl px-4 py-20">
      <div className="relative overflow-hidden rounded-xl border border-primary/40 bg-gradient-to-br from-card via-card to-primary/10 p-10 md:p-16">
        <div className="grid-bg absolute inset-0 opacity-30" />
        <div className="relative grid gap-10 md:grid-cols-2 md:items-center">
          <div>
            <div className="text-xs uppercase tracking-[0.25em] text-primary">// For mechanics</div>
            <h2 className="mt-2 font-display text-4xl md:text-5xl">
              Your knowledge is worth money. <span className="text-primary">Sell it.</span>
            </h2>
            <p className="mt-4 max-w-lg text-muted-foreground">
              Upload tutorials, sell service manuals, and grow your shop's reputation with verified
              reviews. Keep 80% of every sale.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/auth" search={{ mode: "signup" }}>
                  <Upload className="h-4 w-4" /> Start uploading
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/pricing">See payouts</Link>
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: DollarSign, k: "80%", v: "Revenue share" },
              { icon: ShieldCheck, k: "Verified", v: "Mechanic badge" },
              { icon: Star, k: "4.8★", v: "Avg shop rating" },
              { icon: Users, k: "240K+", v: "Active customers" },
            ].map((s) => (
              <div key={s.v} className="panel rounded-md p-5">
                <s.icon className="h-5 w-5 text-primary" />
                <div className="mt-3 font-display text-3xl">{s.k}</div>
                <div className="text-xs uppercase tracking-widest text-muted-foreground">
                  {s.v}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
