import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, Play, Star, SlidersHorizontal, Upload } from "lucide-react";
// import { tutorials } from "@/lib/mock-data";
import { useState, useEffect } from "react";
import { API_URL } from "../lib/api";
import { useAuth } from "../lib/auth";

import { PlatformLayout } from "../components/platform-layout";

export const Route = createFileRoute("/browse")({
  head: () => ({
    meta: [
      { title: "MotiZ Motion — Automotive Culture" },
      { name: "description", content: "Discover automotive culture through DIY builds, drifting, rally, car shows, reviews and more on MotiZ Motion." },
    ],
  }),
  component: Browse,
});

const categories = [
  "All",
  "Engine",
  "Brakes",
  "Electrical",
  "Transmission",
  "Suspension",
  "Exhaust",
  "Diagnostics",
  "Cooling",
  "Fuel System",
  "Steering",
  "Air Conditioning"
];
const difficulties = ["All", "Easy", "Medium", "Hard"] as const;

type Tutorial = {
  id: string;
  mechanic_id: string;
  shopname: string;
  title: string;
  firstname: string;
  description: string;
  video_url: string;
  thumbnail: string;
  make: string;
  model: string;
  year: number;
  difficulty: "Easy" | "Medium" | "Hard";
  category: string;
  estimated_time: number;
  status: string;
  views: number;
  created_at: string;
  updated_at: string;
};

function formatDuration(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function Browse() {
const { user } = useAuth();

 useEffect(() => {
  fetch(`${API_URL}/tutorials`)
    .then((res) => res.json())
    .then((data) => {
      setTutorials(Array.isArray(data) ? data : []);
    })
    .catch(() => setTutorials([]));
}, []);

  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [diff, setDiff] = useState<(typeof difficulties)[number]>("All");
const [tutorials, setTutorials] = useState<Tutorial[]>([]);

  console.log(tutorials)
  const filtered = (tutorials ?? []).filter((t) => {
     const matchQ =
  !q ||
  [
    t.title,
    t.description,
    t.make,
    t.model,
    t.shopname,
    t.firstname,
    t.category,
    String(t.year),
  ]
    .join(" ")
    .toLowerCase()
    .includes(q.toLowerCase());
const matchC =
  cat === "All" ||
  t.category.toLowerCase() === cat.toLowerCase();
      const matchD = diff === "All" || t.difficulty === diff;
    return matchQ && matchC && matchD;
  });
  


  return (
  <PlatformLayout>
      <section className="border-b border-border bg-card/40">
        <div className="mx-auto max-w-7xl px-4 py-12">
         <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
  <div>
    <div className="text-xs uppercase tracking-[0.25em] text-primary">
      MOTIZ / AUTOMOTIVE CULTURE
    </div>
    <h1 className="mt-2 font-display text-5xl font-black uppercase tracking-tight sm:text-7xl">
          MotiZ <span className="text-primary">Motion.</span>
        </h1>
    <p className="mt-2 max-w-xl text-muted-foreground">
      From garage builds and DIY fixes to drifting, rally and car culture. This is where automotive passion moves.
    </p>
  </div>

  {user?.role === "mechanic" && (
    <Link
      to="/dashboard/upload"
      className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
    >
      <Upload className="h-4 w-4" />
      Upload Content
    </Link>
  )}
</div>
          <div className="mt-6 flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search builds, BMW, drifting, brake fixes…"
                className="h-12 pl-11"
              />
            </div>
            <Button size="lg" className="h-12">
              <Filter className="h-4 w-4" /> Search
            </Button>
          </div>
        </div>
      </section>

      <div className="relative isolate overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 -z-10 bg-cover bg-center opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, rgba(10,10,10,0.55), rgba(10,10,10,0.94)), url('/images/motiz-motion-bg.jpg')",
          }}
        />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-background/20 via-transparent to-background" />
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[240px_1fr]">
        <aside className="space-y-6">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
              <SlidersHorizontal className="h-3 w-3" /> Category
            </div>
            <div className="flex flex-wrap gap-1.5 md:flex-col md:gap-1">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={`rounded-md px-3 py-1.5 text-left text-sm transition ${
                    cat === c
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-3 text-xs uppercase tracking-widest tx-wt text-muted-foreground">
              Difficulty
            </div>
            <div className="flex flex-wrap gap-1.5">
              {difficulties.map((d) => (
                <button
                  key={d}
                  onClick={() => setDiff(d)}
                  className={`rounded-md border px-3 py-1.5 text-xs transition ${
                    diff === d
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.25em] text-primary">
                The automotive feed
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold uppercase">
                Explore the motion
              </h2>
            </div>
            <div className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{filtered.length}</span> results
            </div>
            <select className="rounded-md border border-border bg-card px-3 py-1.5 text-sm">
              <option>Most popular</option>
              <option>Newest</option>
              <option>Top rated</option>
            </select>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((t) => (
              <Link
                key={t.id}
                to="/tutorials/$id"
                params={{ id: t.id }}
                className="panel group flex flex-col overflow-hidden rounded-lg transition hover:border-primary/60"
              >
                <div className="relative aspect-video overflow-hidden">
                 <video
    src={`${API_URL}${t.video_url}`}
    className="h-full w-full object-cover"
    muted
    preload="metadata"
/>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <Badge className="absolute text-white left-3 top-3 bg-background/80 backdrop-blur">{t.difficulty}</Badge>
                  {t.premium && <Badge className="absolute right-3 top-3 bg-primary text-primary-foreground">PRO</Badge>}
<div className="absolute bottom-3 right-3 rounded bg-background/80 px-2 py-0.5 font-mono text-xs">
  {formatDuration(t.estimated_time)}
</div>                  <div className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow">
                      <Play className="h-6 w-6 fill-current" />
                    </div>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="text-xs uppercase tracking-wider text-primary">{t.vehicle}</div>
                  <h3 className="mt-1.5 line-clamp-2 font-semibold leading-snug group-hover:text-primary">{t.title}</h3>
                  <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted-foreground">
                    <span>by {t.firstname}</span>
                    <span className="flex items-center gap-1">
                      <Star className="h-3 w-3 fill-primary text-primary" /> {t.rating}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="panel mt-4 rounded-lg p-12 text-center text-muted-foreground">
              Nothing found in the motion feed. Try different search terms or filters.
            </div>
          )}
        </div>
      </div>
      </div>
      </PlatformLayout>
  );
}
