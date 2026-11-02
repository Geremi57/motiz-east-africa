import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, type CSSProperties } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import {
  Compass,
  Play,
  Users,
  Star,
  Upload,
  MessageSquare,
  Heart,
  Camera,
  Globe2,
  ArrowRight,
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

import peopleImage from "@/assets/people-and-cars.jpeg?url";



export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title: "MotiZ East Africa  The Home of Car Culture",
      },
      {
        name: "description",
        content:
          "MotiZ is the automotive community for everyone who loves cars. Share videos, join groups, discover builds, meet people, ask questions and talk about everything on wheels.",
      },
      {
        property: "og:title",
        content: "MotiZ East Africa The Home of Car Culture",
      },
      {
        property: "og:description",
        content:
          "Share. Discover. Connect. MotiZ brings car lovers, drivers, mechanics, creators and automotive communities together.",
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
      {/* <Testimonials /> */}
      <CommunityStories />
      {/* <ForMechanicsCTA /> */}
      <FinalBrandCTA />
      <SiteFooter />
    </div>
  );
}

/* ---------------- HERO ---------------- */

function Hero() {
  const imgRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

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
        imgRef.current.style.transform = `translate3d(0, ${
          y * (mobile ? 0.15 : 0.35)
        }px, 0) scale(${1 + p * 0.12})`;
      }

      if (contentRef.current) {
        contentRef.current.style.transform = `translate3d(0, ${
          y * (mobile ? 0.08 : 0.18)
        }px, 0)`;

        contentRef.current.style.opacity = String(
          Math.max(0, 1 - p * 1.3),
        );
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
      <div
        ref={imgRef}
        className="absolute inset-0 -z-10 will-change-transform"
      >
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
      <div
        aria-hidden
        className="pointer-events-none absolute inset-6 hidden md:block"
      >
        <span className="absolute left-0 top-0 h-6 w-6 border-l border-t border-primary/50" />
        <span className="absolute right-0 top-0 h-6 w-6 border-r border-t border-primary/50" />
        <span className="absolute bottom-0 left-0 h-6 w-6 border-b border-l border-primary/50" />
        <span className="absolute bottom-0 right-0 h-6 w-6 border-b border-r border-primary/50" />



        
      </div>

      {/* Hero content */}
      <div
        ref={contentRef}
        className="relative mx-auto flex min-h-[88vh] max-w-7xl items-center justify-center px-4 pb-32 pt-20 will-change-transform md:min-h-[95vh]"
      >
        {/* <div className="max-w-5xl text-center"> */}
          <div className="w-full max-w-7xl text-center">
          <h1 className="mt-8 font-display leading-[0.94] tracking-tight">

 <span
  className="hero-in block text-6xl uppercase leading-none tracking-wide bg-gradient-to-r from-foreground via-primary to-primary bg-clip-text text-transparent sm:text-7xl md:text-8xl lg:text-[9rem]"
  style={{
    animationDelay: "250ms",
    fontFamily: '"Rubik Wet Paint", cursive',
  }}
>
  motiZ.
</span>

<span
  className="hero-in mt-4 block whitespace-nowrap text-3xl sm:text-5xl md:text-6xl lg:text-[6.5rem] bg-gradient-to-r from-foreground via-foreground/80 to-primary bg-clip-text text-transparent"
  style={{
    fontFamily: '"Rubik Wet Paint", cursive',
  }}
>
  Born From Car Culture.
</span>
</h1>

          {/* <p
            className="font-graffiti hero-in mx-auto mt-9 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg"
            style={{ animationDelay: "650ms" }}
          >
            For everyone who loves cars. Share what you drive,
            discover what others build, join groups, start conversations and
            be part of the culture.
          </p> */}

        <div
  className="hero-in mt-12 flex justify-center"
  style={{ animationDelay: "800ms" }}
>
  <AuthLink
    to="/community"
    mode="signup"
    // className="group relative inline-flex -rotate-2 items-center gap-3 border-2 border-foreground bg-primary px-9 py-5 text-foreground shadow-[6px_6px_0_var(--foreground)] transition-all duration-300 hover:rotate-0 hover:translate-x-1 hover:translate-y-1 hover:shadow-[3px_3px_0_var(--foreground)]"
            className="group relative inline-flex -rotate-2 items-center gap-3 border-2 border-primary bg-[#171717] px-9 py-5 text-primary shadow-[6px_6px_0_var(--primary)] transition-all duration-300 hover:rotate-0 hover:translate-x-1 hover:translate-y-1 hover:shadow-[3px_3px_0_var(--primary)]"
  >
    <span
  className="text-xl uppercase tracking-wider text-primary sm:text-2xl"
  style={{ fontFamily: '"Rubik Wet Paint", cursive' }}
>
  Join the Culture
</span>

    <ArrowRight className="h-6 w-6 transition-transform duration-300 group-hover:translate-x-2" />
  </AuthLink>
</div>
        </div>
      </div>

      
    </section>
  );
}
/* ---------------- STATS (overlaps hero) ---------------- */
/* ---------------- COMMUNITY SIGNALS ---------------- */

function StatsBar() {
  const moments = [
    {
      code: "02",
      title: "THE CRAFT",
      description: "The hands and minds behind every machine.",
      image:
        "https://dlraauto.co.ke/storage/2024/08/dlra-mechanic-1.jpg",
      alt: "Mechanic working in a Nairobi automotive workshop",
    },
    {
      code: "03",
      title: "THE PEOPLE",
      description: "The community that keeps the culture alive.",
  image:
  // "https://cars.motorsportskenya.org/wp-content/uploads/2023/03/Sunset-02315.jpg"
  peopleImage,
      alt: "Car enthusiasts at the Nairobi Sunset GT Motorshow",
    },
    {
      code: "04",
      title: "THE BUILDS",
      description: "Machines built to stand apart.",
      image:
        "https://media.1815.io/topgear/i/width%3D1784%26height%3D1004/2026/04/TopGear-subaru-tuner-afrika-13.jpg",
      alt: "Modified Subaru performance cars in Nairobi",
    },
  ];

  return (
    <section className="relative z-10 overflow-hidden px-3 pb-24 pt-12 sm:px-5 lg:px-8 md:pb-32">
      <div className="mx-auto max-w-[1600px]">
        {/* Section introduction */}
        <ScrollReveal variant="up">
          <div className="mb-10 flex flex-col justify-between gap-5 md:mb-14 md:flex-row md:items-end">
            <div>
              <span className="font-mono text-xs tracking-[0.3em] text-primary">
                01 / THE CULTURE
              </span>

              <h2 className="mt-5 max-w-3xl font-display text-4xl uppercase leading-[0.95] tracking-tight sm:text-5xl md:text-7xl">
                More than machines.
                <br />
                <span className="text-primary">
                  It's a way of life.
                </span>
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground md:text-base">
              From the dusty stages of Naivasha to the streets and
              workshops of Nairobi. This is the culture we live for.
            </p>
          </div>
        </ScrollReveal>

        {/* Asymmetric editorial composition */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
          {/* Main Safari Rally feature */}
          <ScrollReveal
            variant="left"
            className="lg:col-span-7"
          >
            <div className="group relative isolate h-[460px] overflow-hidden rounded-xl bg-card sm:h-[560px] lg:h-[760px]">
              <img
                src="https://toyotagazooracing.com/-/media/TMC/tgr/jpn/contents/wrc/images/report/2021/06/photo-day1-08.jpg"
                alt="Toyota rally car during Safari Rally Kenya"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
              
              <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-transparent" />

              <div className="absolute left-6 top-6 flex items-center gap-3 md:left-9 md:top-9">
                <span className="h-px w-8 bg-primary" />
                <span className="font-mono text-[10px] tracking-[0.25em] text-white sm:text-xs">
                  NAIVASHA, KENYA / 01
                </span>
              </div>

              <span className="absolute right-7 top-7 hidden font-mono text-xs tracking-widest text-white/70 sm:block">
                MOTIZ / EA
              </span>

              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-9 md:p-12">
                <span className="font-mono text-xs tracking-[0.3em] text-primary">
                  THE MACHINES
                </span>

                <h3 className="mt-3 font-display text-5xl uppercase leading-none text-white sm:text-6xl md:text-8xl">
                  Born to <span className="text-primary">Rally.</span>
                </h3>

                <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75 md:text-base">
                  From the legendary Safari Rally to the machines
                  enthusiasts build in their own garages.
                </p>

                <div className="mt-7 flex items-center gap-3">
                  <span className="h-px w-12 bg-primary" />
                  <span className="font-mono text-[10px] tracking-[0.25em] text-white/70">
                    RIFT VALLEY / KENYA
                  </span>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Supporting editorial moments */}
          <div className="flex flex-col gap-4 lg:col-span-5 lg:gap-5">
            {moments.map((item, index) => (
              <ScrollReveal
                key={item.code}
                variant="right"
                delay={index * 100}
                className="min-h-0 flex-1"
              >
                <div className="group relative isolate min-h-[260px] h-full overflow-hidden rounded-xl bg-card sm:min-h-[300px] lg:min-h-0">
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  {/* <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" /> */}
                 <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <span className="absolute left-6 top-6 font-mono text-xs tracking-[0.25em] text-primary">
                    / {item.code}
                  </span>

                  <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                    <h3 className="font-display text-3xl uppercase text-white sm:text-4xl md:text-5xl">
                      {item.title}
                    </h3>

                    <p className="mt-2 max-w-sm text-sm text-white/70">
                      {item.description}
                    </p>

                    <div className="mt-5 h-px w-10 bg-primary transition-all duration-500 group-hover:w-20" />
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>

        {/* Editorial footer */}
        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-border/50 pt-6 sm:flex-row sm:items-center">
          <span className="font-mono text-[10px] tracking-[0.3em] text-muted-foreground">
            BUILT AROUND THE CULTURE
          </span>

          <span className="font-display text-xl uppercase tracking-wider text-primary">
            EAST AFRICA. ONE CULTURE.
          </span>
        </div>
      </div>
    </section>
  );
}

/* ---------------- JOURNEY (sticky storytelling) ---------------- */
/* ---------------- THE MOTIZ EXPERIENCE ---------------- */

const experiences = [
  {
    icon: Compass,
    number: "01",
    title: "Discover",
    label: "EXPLORE",
    body: "Find cars, people, videos, builds, conversations and communities that match what you're into.",
  },
  {
    icon: Upload,
    number: "02",
    title: "Share",
    label: "CREATE",
    body: "Post photos, videos, stories, projects and moments from your world of cars.",
  },
  {
    icon: Users,
    number: "03",
    title: "Connect",
    label: "PEOPLE",
    body: "Follow people you like, join groups, meet other enthusiasts and find your corner of the community.",
  },
  {
    icon: MessageSquare,
    number: "04",
    title: "Join in",
    label: "SOCIAL",
    body: "Comment, react, chat, debate, laugh, ask questions and become part of what's happening.",
  },
];

function Journey() {
  const { ref, progress } = useScrollProgress<HTMLDivElement>();

  const active = Math.min(
    experiences.length - 1,
    Math.floor(progress * experiences.length),
  );

  return (
    <section className="relative mt-28 md:mt-40">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-10 left-0 right-0 overflow-hidden"
      >
        <div
  className="whitespace-nowrap text-[22vw] leading-none text-primary/[0.13]"
  style={{
    fontFamily: '"Rubik Wet Paint", cursive',
    WebkitTextStroke: "1px rgba(249, 115, 22, 0.25)",
  }}
>
  Journey
</div>
      </div>

      <div className="relative mx-auto grid max-w-[1400px] gap-14 px-5 md:grid-cols-[5fr_7fr] md:gap-20 lg:px-8">
        <div className="md:sticky md:top-32 md:h-fit md:py-10">
          <ScrollReveal variant="left">
            <SectionLabel index="02">
              The MotiZ experience
            </SectionLabel>

            {/* <h2 className="mt-5 font-display text-4xl leading-[0.88] md:text-7xl lg:text-7xl font-graffiti">
              Find your{" "}
              <span className="text-primary">place</span> in the culture.
            </h2> */}

           <h2 className="mt-5 font-graffiti  text-4xl leading-[0.88] md:text-7xl lg:text-7xl">
  Find your{" "}
  <span className="text-primary">place</span> in the culture.
</h2>

            <p className="mt-6 max-w-md text-muted-foreground md:text-lg">
              MotiZ is a place to discover what people are driving, building,
              filming and talking about and to add your own voice to it.
            </p>
          </ScrollReveal>

          
        </div>

        <div ref={ref} className="relative pb-10">
          <div
            aria-hidden
            className="absolute bottom-10 left-6 top-10 w-px bg-border md:left-8"
          >
            <div
              className="w-px bg-gradient-to-b from-primary to-primary/30 transition-[height] duration-200"
              style={{
                height: `${progress * 100}%`,
              }}
            />
          </div>

          <ol className="space-y-8 md:space-y-14">
            {experiences.map((item, index) => {
              const on = index <= active;

              return (
                <ScrollReveal
                  as="li"
                  key={item.number}
                  variant="right"
                  className="relative pl-16 md:pl-24"
                >
                  <div
                    className={cn(
                      "absolute left-0 top-6 flex h-12 w-12 items-center justify-center rounded-full border bg-background transition-all duration-500 md:h-16 md:w-16",
                      on
                        ? "border-primary text-primary shadow-glow"
                        : "border-border text-muted-foreground",
                    )}
                  >
                    <item.icon className="h-5 w-5 md:h-6 md:w-6" />
                  </div>

                  <div
                    className={cn(
                      "panel lift relative overflow-hidden rounded-xl border border-primary/20 bg-card/80 p-6 shadow-panel transition-all duration-500 md:p-9",
                      on ? "opacity-100" : "opacity-60",
                    )}
                  >
                    <span
                      aria-hidden
                      // className="pointer-events-none absolute -right-2 -top-6 font-display text-[9rem] leading-none text-outline"
                      className="pointer-events-none absolute -right-2 -top-6 font-display text-[9rem] leading-none text-primary/[0.12]"
                    >
                      {item.number}
                    </span>

                    <div className="relative">
                      <div className="font-mono text-[10px] tracking-[0.3em] text-primary">
                        {item.label}
                      </div>

                      {/* <h3 className="mt-3 font-display text-4xl md:text-6xl">
                        {item.title}
                      </h3> */}

                     <h3 className="mt-3 font-display text-4xl md:text-6xl">
  {item.title}
</h3>

                      <p className="mt-4 max-w-lg text-muted-foreground md:text-base">
                        {item.body}
                      </p>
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
  {
    q: "Show us your first car 👀",
    who: "Brian K.",
    role: "Car Enthusiast",
    place: "Nairobi",
    replies: 28,
    ago: "2m",
  },
  {
    q: "Anyone else obsessed with JDM builds?",
    who: "Amani T.",
    role: "Driver",
    place: "Kampala",
    replies: 42,
    ago: "7m",
  },
  {
    q: "What's the cleanest build you've seen this week?",
    who: "Grace M.",
    role: "Enthusiast",
    place: "Dar es Salaam",
    replies: 19,
    ago: "12m",
  },
];



const posts = [
  {
    type: "photo",
    who: "Brian K.",
    place: "Nairobi",
    text: "Finally got the project looking the way I imagined it. The late nights were worth it. 🥹",
    image: "/images/people-and-cars.jpeg",
    likes: "128",
    comments: "24",
    ago: "12m",
  },
  {
    type: "text",
    who: "Amani T.",
    place: "Kampala",
    text: "Unpopular opinion: A clean stock car beats a badly modified one. Fight me. 😂",
    likes: "86",
    comments: "31",
    ago: "25m",
  },
  {
    type: "photo",
    who: "Grace M.",
    place: "Dar es Salaam",
    text: "Weekend therapy. Nothing beats being around machines like these. ❤️",
    image: "/images/car-meet.jpeg",
    likes: "214",
    comments: "42",
    ago: "38m",
  },
];

const reactions = [
  { text: "BROOO 😭", className: "-left-2 top-[17%] -rotate-6" },
  { text: "CLEAN BUILD 🔥", className: "-right-2 top-[48%] rotate-3" },
  { text: "NEED THIS.", className: "bottom-[5%] left-[12%] -rotate-3" },
];

function CommunityBlock() {
  return (
    <section className="relative mt-24 overflow-hidden border-y border-border bg-card/30 py-24 md:mt-32 md:py-32">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-20 [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)]" />

      <div className="pointer-events-none absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-primary/5 blur-[120px]" />

      <div className="relative mx-auto grid max-w-[1600px] gap-16 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-20 lg:px-10">

        {/* Community introduction */}
        <ScrollReveal variant="blur" className="lg:col-span-5">
          <SectionLabel index="03">THE COMMUNITY</SectionLabel>

          <div className="mt-8">
            <span className="font-mono text-xs tracking-[0.3em] text-primary">
              MORE THAN JUST CARS.
            </span>

            <h2 className="mt-5 font-graffiti text-5xl uppercase leading-[0.88] tracking-tight sm:text-6xl md:text-7xl lg:text-[4.5rem]">
              Your people.
              <br />
              Your <span className="text-primary">culture.</span>
              <br />
              Your MotiZ.
            </h2>
          </div>

          <p className="mt-8 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">
            From weekend builds and project cars to road trips, car meets,
            wild stories, opinions, photos, videos and everything in between.
            There's a place for you here.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-6">
            <AuthLink to="/community" className={primaryBtn}>
              <Users className="h-5 w-5" />
              Enter MotiZ
            </AuthLink>

            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {["B", "A", "G", "J"].map((letter) => (
                  <span
                    key={letter}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-background bg-secondary text-xs font-semibold"
                  >
                    {letter}
                  </span>
                ))}
              </div>

              <span className="text-xs leading-relaxed text-muted-foreground">
                Built by enthusiasts.
                <br />
                Open to everyone.
              </span>
            </div>
          </div>

          <div className="mt-14 hidden items-center justify-between border-t border-border/60 pt-5 sm:flex">
            <span className="font-mono text-[10px] tracking-[0.25em] text-muted-foreground">
              EAST AFRICA / EST. MOTIZ
            </span>
            <span className="font-display text-lg uppercase text-primary">
              Find your people.
            </span>
          </div>
        </ScrollReveal>


{/* Social feed composition */}
<div className="relative lg:col-span-7">
  <div className="mb-6">
    <span className="font-mono text-[10px] tracking-[0.3em] text-primary">
      INSIDE MOTIZ
    </span>
    <h3 className="mt-2 font-display text-2xl uppercase sm:text-3xl">
      Life in the fast lane.
    </h3>
    <p className="mt-2 text-sm text-muted-foreground">
      There's always something happening in the community.
    </p>
  </div>

  <div className="relative mx-auto max-w-xl px-2 pb-2 pt-3 sm:px-8">
    {/* Featured community post */}
    <ScrollReveal variant="right">
      <article className="group relative z-10 overflow-hidden rounded-xl border border-border/80 bg-background shadow-xl transition-colors duration-300 hover:border-primary/40">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/30 bg-primary/10 font-display text-lg text-primary">
              B
            </div>
            <div>
              <p className="text-sm font-semibold">Brian K.</p>
              <p className="text-xs text-muted-foreground">
                Nairobi, Kenya · Community member
              </p>
            </div>
          </div>
          <span className="text-xs tracking-widest text-muted-foreground">
            MOTIZ / 001
          </span>
        </div>

        <div className="relative overflow-hidden bg-secondary">
          <img
            src={peopleImage}
            alt="Car enthusiasts and automotive culture"
            loading="lazy"
            className="h-[230px] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] sm:h-[290px]"
          />
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-sm leading-relaxed sm:text-base">
            Finally got the project looking the way I imagined it.
            The late nights were worth it. 🥹
          </p>

          <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-4">
            <div className="flex items-center gap-5 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Heart className="h-4 w-4 text-primary" />
                128
              </span>
              <span className="flex items-center gap-1.5">
                <MessageSquare className="h-4 w-4" />
                24
              </span>
            </div>
            <span className="text-[10px] font-mono tracking-wider text-primary">
              COMMUNITY POST
            </span>
          </div>
        </div>
      </article>
    </ScrollReveal>

    {/* Small community reactions */}
    <div className="pointer-events-none absolute inset-0 z-20">
      <div className="absolute -left-1 top-[12%] rounded-lg border border-primary/30 bg-background/95 px-3 py-2 shadow-lg sm:-left-7">
        <span className="text-xs font-semibold">
          🔥 Clean build!
        </span>
      </div>

      <div className="absolute -right-1 top-[38%] rounded-lg border border-border bg-background/95 px-3 py-2 shadow-lg sm:-right-7">
        <span className="text-xs font-semibold">
          👀 Need more pics
        </span>
      </div>

      <div className="absolute -left-1 bottom-[12%] rounded-lg border border-border bg-background/95 px-3 py-2 shadow-lg sm:-left-7">
        <span className="text-xs font-semibold">
          ❤️ That's beautiful
        </span>
      </div>
    </div>
  </div>

  {/* What you can do on MotiZ */}
  <div className="mt-8 border-y border-border/60 py-5">
    <p className="mb-4 font-mono text-[10px] tracking-[0.25em] text-muted-foreground">
      MORE THAN JUST A COMMUNITY
    </p>

    <div className="grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-4">
      {[
        { icon: "▶", title: "WATCH", detail: "Automotive videos" },
        { icon: "⌕", title: "DISCOVER", detail: "Cars & builds" },
        { icon: "＋", title: "SHARE", detail: "Your moments" },
        { icon: "↗", title: "CONNECT", detail: "Your people" },
      ].map((item) => (
        <div key={item.title} className="flex flex-col gap-1">
          <span className="text-xl font-display text-primary">
            {item.icon}
          </span>
          <span className="text-xs font-bold tracking-wider">
            {item.title}
          </span>
          <span className="text-[11px] text-muted-foreground">
            {item.detail}
          </span>
        </div>
      ))}
    </div>
  </div>

  <div className="mt-5 flex items-center justify-between gap-4">
    <span className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground">
      BUILT AROUND THE CULTURE
    </span>

    <AuthLink
      to="/community"
      className="flex shrink-0 items-center gap-2 text-xs font-semibold text-primary transition-colors hover:text-foreground"
    >
      JOIN THE CULTURE
      <ArrowRight className="h-4 w-4" />
    </AuthLink>
  </div>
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
/* ---------------- COMMUNITY STORIES ---------------- */

const communityStories = [
  {
    icon: Heart,
    text: "There's something different about finding people who get why you can spend an entire Saturday working on one car.",
    author: "A car person",
    detail: "Somewhere in East Africa",
  },
  {
    icon: Camera,
    text: "Every build has a story. Every road trip has a memory. Every car has something worth showing.",
    author: "The MotiZ community",
    detail: "Cars · People · Stories",
  },
  {
    icon: Globe2,
    text: "Different cars. Different cities. Different stories. One place to share them.",
    author: "MotiZ",
    detail: "East Africa",
  },
];

function CommunityStories() {
  return (
    <section className="relative overflow-hidden border-y border-border bg-card/20 py-24 md:py-32">
      <div
        aria-hidden
        className="grid-bg pointer-events-none absolute inset-0 opacity-20"
      />

      <div className="relative mx-auto max-w-[1400px] px-5 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <ScrollReveal variant="left">
            <SectionLabel index="04">
              People & stories
            </SectionLabel>

            <h2 className="mt-5 font-display font-graffiti text-5xl leading-[0.88] md:text-7xl">
              Cars bring{" "}
              <span className="text-primary">people</span> together.
            </h2>
          </ScrollReveal>

          <ScrollReveal variant="up" delay={150}>
            <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">
              MotiZ isn't just about what's under the hood. It's about the
              people, memories, conversations, friendships and stories that
              happen because of cars.
            </p>
          </ScrollReveal>
        </div>

        <div className="mt-16 grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-3">
          {communityStories.map((story, index) => (
            <ScrollReveal
              key={story.author}
              variant="up"
              delay={index * 120}
            >
              <article className="group relative flex min-h-[320px] flex-col justify-between bg-background p-7 transition-colors duration-500 hover:bg-card md:p-9">
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card transition-all duration-500 group-hover:border-primary/50 group-hover:bg-primary/10">
                    <story.icon className="h-5 w-5 text-primary" />
                  </div>

                  <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-muted-foreground">
                    0{index + 1}
                  </span>
                </div>

                <div>
                  <blockquote className="font-display text-2xl leading-tight md:text-3xl">
                    "{story.text}"
                  </blockquote>

                  <div className="mt-6 text-xs text-muted-foreground">
                    <div className="font-medium text-foreground">
                      {story.author}
                    </div>

                    <div className="mt-1">{story.detail}</div>
                  </div>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
/* ---------------- FOR MECHANICS ---------------- */
function FinalBrandCTA() { 
  const worlds = 
  [ { number: "01", icon: Play, title: "Watch", text: "Builds, road trips, car meets, repairs, sounds, stories and everything worth sharing.", tag: "VIDEOS", }, { number: "02", icon: Users, title: "Find your people", text: "Create or join groups around the cars, brands, builds and interests you can't stop talking about.", tag: "GROUPS", }, { number: "03", icon: MessageSquare, title: "Talk", text: "Start conversations, ask questions, drop opinions, share experiences and meet people who get it.", tag: "COMMUNITY", }, { number: "04", icon: Upload, title: "Show off", text: "Your first car. Your latest build. Your cleanest shot. Your weekend project. Put it out there.", tag: "SHARE", }, ];
   return ( 
   <section className="relative mt-24 overflow-hidden border-y border-border md:mt-32"> 
   {/* Background atmosphere */} 
   <div aria-hidden className="grid-bg pointer-events-none absolute inset-0 opacity-20" /> 
   <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[45rem] w-[45rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-[160px]" /> 
   {/* Large background typography */} 
   <div aria-hidden className="pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap font-display text-[22vw] leading-none text-outline opacity-30" > MOTIZ </div> 
   <div className="relative mx-auto max-w-[1600px] px-5 py-24 sm:px-8 md:py-32 lg:px-12 lg:py-40">
     {/* Header */} 
     <div className="grid gap-10 lg:grid-cols-[0.8fr_1.5fr] lg:items-end"> <ScrollReveal variant="left"> <SectionLabel index="05"> More than a car platform </SectionLabel> <div className="mt-5 font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground"> MTZ / THE WORLD </div> </ScrollReveal> <ScrollReveal variant="mask" delay={100}> <h2 className="font-display text-5xl leading-[0.88] tracking-tight sm:text-6xl md:text-7xl lg:text-7xl font-graffiti"> There is always{" "} <span className="text-primary">something</span> happening. </h2> </ScrollReveal> </div> <ScrollReveal variant="up" delay={150}> <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl"> MotiZ is built around the people who make car culture what it is. Post something. Find your people. Start a conversation. Discover something new. Come back tomorrow and see what's happening. </p> </ScrollReveal> {/* Main world grid */} <div className="mt-16 grid gap-px overflow-hidden rounded-xl border border-border bg-border lg:grid-cols-4"> {worlds.map((world, index) => ( <ScrollReveal key={world.number} variant="up" delay={150 + index * 100} > <div className={cn( "group relative flex min-h-[360px] flex-col justify-between overflow-hidden bg-background p-7 transition-all duration-500 hover:bg-card md:p-9", index === 0 && "lg:min-h-[430px]", index === 3 && "lg:min-h-[430px]", )} > {/* Hover glow */} <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-primary/0 blur-3xl transition-all duration-700 group-hover:bg-primary/10" /> {/* Number */} <div className="relative flex items-start justify-between"> <span className="font-mono text-[10px] tracking-[0.3em] text-muted-foreground"> {world.tag} </span> <span className="font-display text-5xl leading-none text-primary/30 transition-colors duration-500 group-hover:text-primary/70"> {world.number} </span> </div> {/* Icon */} <div className="relative"> <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-full border border-border bg-card transition-all duration-500 group-hover:border-primary/60 group-hover:bg-primary/10 group-hover:shadow-glow"> <world.icon className="h-6 w-6 text-primary transition-transform duration-500 group-hover:scale-110" /> </div> <h3 className="font-display text-4xl leading-none md:text-5xl"> {world.title} </h3> <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground"> {world.text} </p> </div> {/* Bottom marker */} <div className="relative mt-8 flex items-center gap-3"> <span className="h-px w-8 bg-primary transition-all duration-500 group-hover:w-16" /> <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-muted-foreground"> Explore </span> </div> </div> </ScrollReveal> ))} </div> {/* Bottom community statement */} <div className="mt-20 grid gap-10 border-t border-border pt-10 md:grid-cols-[1fr_auto] md:items-end"> <ScrollReveal variant="left"> <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary"> Built for everyone </div> 
     <p className="mt-4 max-w-3xl font-display text-3xl leading-tight md:text-4xl font-graffiti">
  Whatever you {" "} <span className="text-primary">Drive</span>. Whatever you're {" "} <span className="text-primary">Drive</span>.
  <span className="text-muted-foreground">
    {" "}
    There's a place for you here.
  </span>
</p>
     
     </ScrollReveal> <ScrollReveal variant="right" delay={200}> <AuthLink to="/community" mode="signup" className={primaryBtn} > <Users className="h-5 w-5" /> Enter the community <ArrowRight className="cta-arrow h-5 w-5" /> </AuthLink> </ScrollReveal> </div> {/* Technical footer marker */} <div aria-hidden className="mt-16 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.25em] text-muted-foreground/60" > <span>MOTIZ EAST AFRICA</span> <div className="hidden items-center gap-3 sm:flex"> <span className="h-px w-12 bg-border" /> <span>COMMUNITY / MEDIA / CULTURE</span> <span className="h-px w-12 bg-border" /> </div> <span>MTZ—05</span> </div> </div> </section> ); }