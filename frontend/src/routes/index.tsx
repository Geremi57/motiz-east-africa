import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, type CSSProperties } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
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
  Quote,
  ChevronDown,
} from "lucide-react";
import heroImg from "@/assets/hero-garage.jpg";
import { tutorials, reviews, stats } from "@/lib/mock-data";
import {
  AnimatedCounter,
  AuthLink,
  ScrollReveal,
  SectionLabel,
  useInView,
  useScrollProgress,
} from "@/components/landing/motion";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MotiZ East Africa — Built for Cars, Powered by the Community" },
      {
        name: "description",
        content:
          "East Africa's automotive community: repair tutorials from real mechanics, service manuals, trusted reviews and a creator economy for mechanics.",
      },
      { property: "og:title", content: "MotiZ East Africa — Built for Cars, Powered by the Community" },
      {
        property: "og:description",
        content: "Learn, connect and grow with drivers, mechanics and automotive businesses across East Africa.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const primaryBtn =
  "group relative inline-flex h-14 items-center justify-center gap-3 overflow-hidden rounded-md bg-primary px-8 text-base font-semibold text-primary-foreground shadow-glow transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_60px_-10px_var(--primary)] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const secondaryBtn =
  "group inline-flex h-14 items-center justify-center gap-3 rounded-md border border-foreground/20 bg-background/40 px-8 text-base font-semibold text-foreground backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/60 hover:bg-background/60 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function Home() {
  return (
    <div className="min-h-screen overflow-x-clip">
      <SiteHeader />
      <Hero />
      <StatsBar />
      <Journey />
      <CommunityBlock />
      <Testimonials />
      <ForMechanicsCTA />
      <SiteFooter />
    </div>
  );
}

/* ---------------- HERO ---------------- */

function Hero() {
  const imgRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const vh = window.innerHeight;
      if (y > vh * 1.2) return;
      const p = y / vh;
      if (imgRef.current) {
        imgRef.current.style.transform = `translate3d(0, ${y * (mobile ? 0.15 : 0.35)}px, 0) scale(${1 + p * 0.12})`;
      }
      if (contentRef.current) {
        contentRef.current.style.transform = `translate3d(0, ${y * (mobile ? 0.08 : 0.18)}px, 0)`;
        contentRef.current.style.opacity = String(Math.max(0, 1 - p * 1.3));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="relative isolate overflow-hidden">
      {/* Photograph layer */}
      <div ref={imgRef} className="absolute inset-0 -z-10 will-change-transform">
        <img
          src={heroImg}
          alt="Mechanic working on an engine in a garage"
          width={1920}
          height={1080}
          fetchPriority="high"
          className="hero-zoom h-full w-full object-cover opacity-60"
        />
      </div>
      {/* Atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_20%,var(--background)_85%)]" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-background/70 via-background/30 to-background" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-2/5 bg-gradient-to-t from-background via-background/90 to-transparent" />
      <div className="pointer-events-none absolute -left-40 top-1/3 -z-10 h-96 w-96 rounded-full bg-primary/10 blur-[120px]" />
      <div className="grid-bg pointer-events-none absolute inset-0 -z-10 opacity-20 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />

      {/* Technical frame markers */}
      <div aria-hidden className="pointer-events-none absolute inset-6 hidden md:block">
        <span className="absolute left-0 top-0 h-6 w-6 border-l border-t border-primary/50" />
        <span className="absolute right-0 top-0 h-6 w-6 border-r border-t border-primary/50" />
        <span className="absolute bottom-0 left-0 h-6 w-6 border-b border-l border-primary/50" />
        <span className="absolute bottom-0 right-0 h-6 w-6 border-b border-r border-primary/50" />
        <div className="absolute left-8 top-1 font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          MTZ-EA / 01°17′S 36°49′E
        </div>
        <div className="absolute right-8 top-1 font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          Nairobi · Kampala · Dar · Kigali
        </div>
      </div>

      <div
        ref={contentRef}
        className="relative mx-auto flex min-h-[88vh] max-w-7xl items-center justify-center px-4 pb-32 pt-20 will-change-transform md:min-h-[95vh]"
      >
        <div className="max-w-5xl text-center">
          <div
            className="hero-in mx-auto inline-flex items-center gap-2 rounded-full border border-primary/30 bg-background/50 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.25em] text-primary backdrop-blur-md"
            style={{ animationDelay: "100ms" }}
          >
            <span className="relative flex h-2 w-2">
              <span className="live-ping absolute inline-flex h-full w-full rounded-full bg-primary" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            East Africa's automotive platform
          </div>

          <h1 className="mt-8 font-display leading-[0.88] tracking-tight">
            <span
              className="hero-in block text-6xl text-foreground sm:text-7xl md:text-8xl lg:text-[9.5rem]"
              style={{ animationDelay: "250ms" }}
            >
              Built for Cars.
            </span>
            <span
              className="hero-in mt-2 block bg-gradient-to-r from-primary via-primary to-chart-4 bg-clip-text text-4xl text-transparent sm:text-5xl md:text-6xl lg:text-7xl"
              style={{ animationDelay: "450ms" }}
            >
              Powered by the community.
            </span>
          </h1>

          <p
            className="hero-in mx-auto mt-8 max-w-xl text-lg text-muted-foreground md:text-xl"
            style={{ animationDelay: "650ms" }}
          >
            Join the fastest growing automotive community in East Africa.
          </p>

          <div
            className="hero-in mt-10 flex flex-col items-stretch justify-center gap-4 sm:flex-row sm:items-center"
            style={{ animationDelay: "800ms" }}
          >
            <AuthLink to="/community" mode="signup" className={primaryBtn}>
              <Users className="h-5 w-5" />
              Join Community
              <ArrowRight className="cta-arrow h-5 w-5" />
            </AuthLink>
            <Link to="/browse" className={secondaryBtn}>
              <Play className="h-4 w-4 fill-current text-primary transition-transform duration-300 group-hover:scale-110" />
              Explore Tutorials
            </Link>
          </div>
        </div>
      </div>

      <div
        aria-hidden
        className="hero-in absolute bottom-28 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground md:flex"
        style={{ animationDelay: "1200ms" }}
      >
        Scroll
        <ChevronDown className="h-4 w-4 animate-bounce text-primary" />
      </div>
    </section>
  );
}

/* ---------------- STATS (overlaps hero) ---------------- */

function StatsBar() {
  const items = [
    { label: "Verified Mechanics", value: stats.mechanics, icon: Wrench, code: "MEC" },
    { label: "Video Tutorials", value: stats.tutorials, icon: Play, code: "VID" },
    { label: "Service Manuals", value: stats.manuals, icon: BookOpen, code: "MAN" },
    { label: "Problems Solved", value: stats.problemsSolved, icon: CheckCircle2, code: "FIX" },
  ];
  return (
    <section className="relative z-10 -mt-24 px-4">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal variant="scale">
          <div className="relative overflow-hidden rounded-xl border border-border/80 bg-card/70 shadow-panel backdrop-blur-xl">
            <div className="absolute inset-x-0 top-0 h-px overflow-hidden">
              <div className="scan-line h-px w-1/4 bg-gradient-to-r from-transparent via-primary to-transparent" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4">
              {items.map((s, i) => (
                <ScrollReveal
                  key={s.label}
                  variant="up"
                  delay={150 + i * 120}
                  className={cn(
                    "group relative p-6 md:p-8",
                    i % 2 === 1 && "border-l border-border/60",
                    i >= 2 && "border-t border-border/60 md:border-t-0",
                    i === 2 && "md:border-l",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <s.icon className="h-5 w-5 text-primary transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110" />
                    <span className="font-mono text-[10px] tracking-widest text-muted-foreground">
                      {s.code}-0{i + 1}
                    </span>
                  </div>
                  <div className="mt-4 font-display text-4xl leading-none md:text-5xl">
                    <AnimatedCounter value={s.value} />
                    <span className="text-primary">+</span>
                  </div>
                  <div className="mt-2 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                    {s.label}
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </ScrollReveal>
        <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground/70">
          Preview figures · live platform data coming soon
        </p>
      </div>
    </section>
  );
}

/* ---------------- JOURNEY (sticky storytelling) ---------------- */

const steps = [
  {
    icon: Search,
    title: "Discover",
    body: "Explore tutorials, community posts, trusted mechanics and automotive businesses all in one place.",
    meta: "SEARCH · BROWSE · FIND",
  },
  {
    icon: Play,
    title: "Learn",
    body: "Watch real repair videos, maintenance guides and expert tips shared by verified mechanics.",
    meta: "WATCH · READ · FIX",
  },
  {
    icon: Users,
    title: "Connect",
    body: "Ask questions, share your projects, follow creators and engage with the East African automotive community.",
    meta: "ASK · SHARE · FOLLOW",
  },
  {
    icon: Wrench,
    title: "Grow",
    body: "Whether you're a driver, mechanic or business, build your reputation, reach new customers and earn through MotiZ.",
    meta: "BUILD · REACH · EARN",
  },
];

function Journey() {
  const { ref, progress } = useScrollProgress<HTMLDivElement>();
  const active = Math.min(steps.length - 1, Math.floor(progress * steps.length));

  return (
    <section className="relative mt-28 md:mt-40">
      <div aria-hidden className="pointer-events-none absolute -top-10 left-0 right-0 overflow-hidden">
        <div className="text-outline whitespace-nowrap font-display text-[22vw] leading-none">JOURNEY</div>
      </div>
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 md:grid-cols-[5fr_7fr] md:gap-16">
        <div className="md:sticky md:top-32 md:h-fit md:py-10">
          <ScrollReveal variant="left">
            <SectionLabel index="02">What you can do</SectionLabel>
            <h2 className="mt-4 font-display text-5xl leading-[0.9] md:text-7xl">
              Your automotive <span className="text-primary">journey</span> starts here.
            </h2>
            <p className="mt-6 max-w-sm text-muted-foreground">
              Four stages, one ecosystem. MotiZ connects every part of car ownership — from the first question to a thriving shop.
            </p>
          </ScrollReveal>
          <div className="mt-10 hidden items-center gap-4 md:flex" aria-hidden>
            <div className="font-display text-8xl leading-none text-primary">0{active + 1}</div>
            <div className="flex-1">
              <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                Stage {active + 1} / 4
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-300"
                  style={{ width: `${Math.max(8, progress * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div ref={ref} className="relative pb-10">
          {/* connecting rail */}
          <div aria-hidden className="absolute bottom-10 left-6 top-10 w-px bg-border md:left-8">
            <div
              className="w-px bg-gradient-to-b from-primary to-primary/40 transition-[height] duration-200"
              style={{ height: `${progress * 100}%` }}
            />
          </div>
          <ol className="space-y-8 md:space-y-16">
            {steps.map((s, i) => {
              const on = i <= active;
              return (
                <ScrollReveal as="li" key={s.title} variant="right" className="relative pl-16 md:pl-24">
                  <div
                    className={cn(
                      "absolute left-0 top-6 flex h-12 w-12 items-center justify-center rounded-full border bg-background transition-all duration-500 md:h-16 md:w-16",
                      on ? "border-primary text-primary shadow-glow" : "border-border text-muted-foreground",
                    )}
                  >
                    <s.icon className="h-5 w-5 md:h-6 md:w-6" />
                  </div>
                  <div
                    className={cn(
                      "panel lift relative overflow-hidden rounded-lg p-6 transition-opacity duration-500 md:p-8",
                      on ? "opacity-100" : "opacity-60",
                    )}
                  >
                    <span aria-hidden className="text-outline pointer-events-none absolute -right-2 -top-6 font-display text-[9rem] leading-none">
                      0{i + 1}
                    </span>
                    <div className="relative">
                      <div className="font-mono text-[10px] tracking-[0.3em] text-primary">{s.meta}</div>
                      <h3 className="mt-3 font-display text-4xl md:text-5xl">{s.title}</h3>
                      <p className="mt-3 max-w-md text-muted-foreground">{s.body}</p>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---------------- COMMUNITY ---------------- */

const threads = [
  { q: "Audi B8 S4 random misfire only when cold", who: "Brian K.", role: "Driver", place: "Nairobi", replies: 6, ago: "2m" },
  { q: "Stuck oxygen sensor on rusted exhaust", who: "Amani T.", role: "Mechanic", place: "Kampala", replies: 10, ago: "7m" },
  { q: "CVT shudder at 45 mph — flush or replace?", who: "Grace M.", role: "Driver", place: "Dar es Salaam", replies: 14, ago: "12m" },
];

function CommunityBlock() {
  return (
    <section className="relative mt-24 border-y border-border bg-card/30 py-24 md:mt-32 md:py-32">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-30 [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_70%,transparent)]" />
      <div className="relative mx-auto grid max-w-7xl gap-14 px-4 md:grid-cols-2 md:items-center">
        <ScrollReveal variant="blur">
          <SectionLabel index="03">Community</SectionLabel>
          <h2 className="mt-4 font-display text-5xl leading-[0.9] md:text-6xl">
            Where East Africa's car community comes together.
          </h2>
          <p className="mt-6 max-w-lg text-muted-foreground">
            Join thousands of drivers, mechanics, dealerships, creators and automotive businesses sharing repair tips,
            project builds, maintenance advice, reviews and everything happening in the world of cars.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <AuthLink to="/community" className={primaryBtn}>
              <Users className="h-5 w-5" />
              Join the Community
              <ArrowRight className="cta-arrow h-5 w-5" />
            </AuthLink>
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {["B", "A", "G", "J"].map((l) => (
                  <span
                    key={l}
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-secondary text-xs font-semibold"
                  >
                    {l}
                  </span>
                ))}
              </div>
              <span className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="relative flex h-2 w-2">
                  <span className="live-ping absolute inline-flex h-full w-full rounded-full bg-primary" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
                Active now
              </span>
            </div>
          </div>
        </ScrollReveal>

        <div className="relative space-y-4">
          <div aria-hidden className="absolute bottom-8 left-5 top-8 w-px bg-gradient-to-b from-primary/0 via-primary/40 to-primary/0" />
          {threads.map((t, i) => (
            <ScrollReveal key={t.q} variant={i % 2 === 0 ? "right" : "left"} delay={i * 150}>
              <div
                className={cn(
                  "lift relative flex items-start gap-4 rounded-lg border border-border bg-background/90 p-5 backdrop-blur",
                  i === 1 && "md:ml-10",
                  i === 2 && "md:ml-4",
                )}
              >
                <div className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary/15 font-semibold text-primary">
                  {t.who[0]}
                  {i === 0 && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-background bg-primary" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{t.who}</span>
                    <span>· {t.role}</span>
                    <span>· {t.place}</span>
                  </div>
                  <div className="mt-1 font-medium">{t.q}</div>
                  <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MessageSquare className="h-3.5 w-3.5 text-primary" /> {t.replies} replies
                    </span>
                    <span>{t.ago} ago</span>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- REPUTATION ---------------- */

function Stars({ n, delay = 0 }: { n: number; delay?: number }) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.5 });
  return (
    <div ref={ref} className="flex items-center gap-1 text-primary" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: n }).map((_, i) => (
        <Star
          key={i}
          className={cn("h-4 w-4 fill-current transition-all duration-500", inView ? "scale-100 opacity-100" : "scale-50 opacity-0")}
          style={{ transitionDelay: `${delay + i * 80}ms` } as CSSProperties}
        />
      ))}
    </div>
  );
}

function Testimonials() {
  const [featured, ...rest] = reviews;
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 md:py-32">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <ScrollReveal variant="mask">
          <SectionLabel index="04">Reputation</SectionLabel>
          <h2 className="mt-4 max-w-2xl font-display text-5xl leading-[0.9] md:text-6xl">
            Reviews build your shop. We just show them off.
          </h2>
        </ScrollReveal>
        <ScrollReveal variant="up" delay={200}>
          <Link to="/browse" className="group inline-flex items-center gap-2 text-sm font-semibold text-primary">
            <span className="story-link">See mechanics at work</span>
            <ArrowRight className="cta-arrow h-4 w-4" />
          </Link>
        </ScrollReveal>
      </div>

      <div className="mt-14 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        {featured && (
          <ScrollReveal variant="scale">
            <figure className="lift relative flex h-full flex-col overflow-hidden rounded-xl border border-primary/30 bg-gradient-to-br from-card to-primary/5 p-8 md:p-12">
              <Quote aria-hidden className="absolute right-8 top-8 h-20 w-20 text-primary/15" />
              <Stars n={featured.rating} />
              <blockquote className="mt-6 font-display text-3xl leading-tight md:text-5xl">"{featured.body}"</blockquote>
              <figcaption className="mt-auto flex items-center gap-4 pt-10">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary font-display text-xl text-primary-foreground">
                  {featured.author[0]}
                </span>
                <div className="text-sm">
                  <div className="font-semibold">{featured.author}</div>
                  <div className="text-muted-foreground">
                    {featured.role} · for <span className="text-primary">{featured.target}</span>
                  </div>
                </div>
              </figcaption>
            </figure>
          </ScrollReveal>
        )}
        <div className="grid gap-4">
          {rest.slice(0, 3).map((r, i) => (
            <ScrollReveal key={r.id} variant="right" delay={i * 140}>
              <figure className="panel lift flex flex-col rounded-lg p-5">
                <Stars n={r.rating} delay={200} />
                <blockquote className="mt-3 text-sm leading-relaxed">"{r.body}"</blockquote>
                <figcaption className="mt-4 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">{r.author}</span> · {r.role} · for{" "}
                  <span className="text-primary">{r.target}</span>
                </figcaption>
              </figure>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- FOR MECHANICS ---------------- */

function ForMechanicsCTA() {
  const perks = [
    { icon: DollarSign, k: "80%", v: "Revenue share" },
    { icon: ShieldCheck, k: "Verified", v: "Mechanic badge" },
    { icon: Star, k: "4.8★", v: "Avg shop rating", demo: true },
    { icon: Users, k: "240K+", v: "Active customers", demo: true },
  ];
  return (
    <section className="relative px-4 pb-24 md:pb-32">
      <ScrollReveal variant="scale" className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-2xl border border-primary/40 bg-gradient-to-br from-card via-background to-primary/15 p-8 md:p-16">
          <div className="grid-bg grid-drift pointer-events-none absolute inset-0 opacity-40" />
          <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/20 blur-[120px]" />
          <div className="hazard-stripe absolute left-0 right-0 top-0 h-1.5" />

          <div className="relative grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <SectionLabel index="05">For mechanics & businesses</SectionLabel>
              <h2 className="mt-5 font-display text-6xl leading-[0.85] md:text-8xl">
                Your knowledge is worth money.{" "}
                <span className="bg-gradient-to-r from-primary to-chart-4 bg-clip-text text-transparent">Sell it.</span>
              </h2>
              <p className="mt-6 max-w-lg text-lg text-muted-foreground">
                Upload tutorials, sell service manuals, and grow your shop's reputation with verified reviews. Keep 80%
                of every sale.
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <AuthLink to="/dashboard" mode="signup" className={primaryBtn}>
                  <Upload className="h-5 w-5" /> Start uploading
                  <ArrowRight className="cta-arrow h-5 w-5" />
                </AuthLink>
                <Link to="/pricing" className={secondaryBtn}>
                  See payouts
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {perks.map((s, i) => (
                <ScrollReveal key={s.v} variant="up" delay={200 + i * 120}>
                  <div className={cn("lift relative h-full rounded-lg border border-border bg-background/70 p-5 backdrop-blur md:p-6", i % 2 === 1 && "sm:translate-y-6")}>
                    <div className="flex items-center justify-between">
                      <s.icon className="h-5 w-5 text-primary" />
                      {s.demo && (
                        <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                          Demo
                        </span>
                      )}
                    </div>
                    <div className="mt-4 font-display text-4xl md:text-5xl">{s.k}</div>
                    <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{s.v}</div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

/* Kept for other routes that import it */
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
          {t.premium && <Badge className="bg-primary text-primary-foreground">PRO</Badge>}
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
        <h3 className="mt-1.5 line-clamp-2 text-base font-semibold leading-snug group-hover:text-primary">{t.title}</h3>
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
