import { createFileRoute, Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Play, Upload } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { API_URL } from "../lib/api";
import { useAuth } from "../lib/auth";
import { PlatformLayout } from "../components/platform-layout";

export const Route = createFileRoute("/browse")({
  head: () => ({
    meta: [
      { title: "MotiZ Motion — Automotive Culture" },
      {
        name: "description",
        content:
          "Discover automotive tutorials, builds and automotive culture across East Africa.",
      },
    ],
  }),
  component: Browse,
});

type Tutorial = {
  id: string;
  mechanic_id: string;
  shopname: string;
  title: string;
  firstname: string;
  lastname?: string;
  description: string;
  video_url: string;
  thumbnail: string;
  make: string;
  model: string;
  year: number;
  difficulty: "Easy" | "Medium" | "Hard";
  category: string;
  content_type: string;
  is_sponsored: boolean;
  estimated_time: number;
  status: string;
  views: number;
  created_at: string;
  updated_at: string;
};

function mediaUrl(path?: string) {
  if (!path) return undefined;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

function formatDuration(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function Browse() {
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [diff, setDiff] = useState("All");
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const activePreview = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/tutorials`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load videos");
        return res.json();
      })
      .then((data) => setTutorials(Array.isArray(data) ? data : []))
      .catch(() => setTutorials([]));
  }, []);

  const categories = [
    "All",
    ...Array.from(
      new Set(tutorials.map((tutorial) => tutorial.category).filter(Boolean)),
    ),
  ];

  const filtered = tutorials.filter((tutorial) => {
    const searchText = [
      tutorial.title,
      tutorial.description,
      tutorial.make,
      tutorial.model,
      tutorial.shopname,
      tutorial.firstname,
      tutorial.category,
      String(tutorial.year),
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchText.includes(q.toLowerCase());
    const matchesCategory =
      cat === "All" || tutorial.category.toLowerCase() === cat.toLowerCase();
    const matchesDifficulty =
      diff === "All" || tutorial.difficulty === diff;

    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const featured = [...filtered]
    .sort(
      (a, b) =>
        Number(b.is_sponsored) - Number(a.is_sponsored) ||
        Date.parse(b.created_at) - Date.parse(a.created_at),
    )
    .slice(0, 2);

  const featuredIds = new Set(featured.map((tutorial) => tutorial.id));
  const feed = filtered.filter((tutorial) => !featuredIds.has(tutorial.id));

  function startPreview(event: MouseEvent<HTMLVideoElement>) {
    const video = event.currentTarget;

    if (activePreview.current && activePreview.current !== video) {
      activePreview.current.pause();
      activePreview.current.currentTime = 0;
    }

    activePreview.current = video;
    video.currentTime = 0;
    void video.play().catch(() => {
      // Playback can be blocked by the browser; the card remains clickable.
    });
  }

  function stopPreview(event: MouseEvent<HTMLVideoElement>) {
    const video = event.currentTarget;
    video.pause();
    video.currentTime = 0;

    if (activePreview.current === video) {
      activePreview.current = null;
    }
  }

  function VideoCard({
    tutorial,
    featuredCard = false,
  }: {
    tutorial: Tutorial;
    featuredCard?: boolean;
  }) {
    const vehicle = [
      tutorial.year,
      tutorial.make,
      tutorial.model,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <Link
        to="/tutorials/$id"
        params={{ id: tutorial.id }}
        className="group min-w-0"
      >
        <div
          className={`relative overflow-hidden rounded-xl bg-black ${
            featuredCard ? "aspectch" : "aspect-[3/4]"
          }`}
        >
          <video
            src={mediaUrl(tutorial.video_url)}
            poster={mediaUrl(tutorial.thumbnail)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            muted
            loop
            playsInline
            preload="metadata"
            onMouseEnter={startPreview}
            onMouseLeave={stopPreview}
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            {tutorial.is_sponsored && (
              <Badge className="border-0 bg-primary text-primary-foreground">
                Sponsored
              </Badge>
            )}
            <Badge className="border-0 bg-black/60 text-white backdrop-blur">
              {tutorial.category}
            </Badge>
          </div>

          <div className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white opacity-90 transition group-hover:bg-primary">
            <Play className="h-4 w-4 fill-current" />
          </div>

          <div className="absolute inset-x-0 bottom-0 p-4 text-white">
            <div className="mb-2 flex items-center gap-2 text-xs font-medium text-white/75">
              {vehicle && <span>{vehicle}</span>}
              {tutorial.estimated_time > 0 && (
                <>
                  <span>·</span>
                  <span>{formatDuration(tutorial.estimated_time)}</span>
                </>
              )}
            </div>

            <h3
              className={`font-semibold leading-snug ${
                featuredCard ? "text-xl sm:text-2xl" : "text-base"
              }`}
            >
              {tutorial.title}
            </h3>

            <p className="mt-2 text-xs text-white/70">
              {tutorial.firstname || tutorial.shopname || "MotiZ creator"}
            </p>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <PlatformLayout>
      <main className="mx-auto min-h-screen max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">
              MotiZ Motion
            </p>
            <h1 className="mt-1 text-2xl font-black uppercase tracking-tight sm:text-3xl">
              Discover automotive culture
            </h1>
          </div>

          {user?.role === "mechanic" && (
            <Link
              to="/dashboard/upload"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              <Upload className="h-4 w-4" />
              Upload content
            </Link>
          )}
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder="Search cars, builds, tutorials and creators..."
              className="h-11 pl-10"
            />
          </div>

          <select
            value={diff}
            onChange={(event) => setDiff(event.target.value)}
            className="h-11 rounded-md border border-border bg-card px-3 text-sm"
          >
            <option value="All">All difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        <nav className="mt-5 flex gap-2 overflow-x-auto border-b border-border pb-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setCat(category)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                cat === category
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {category}
            </button>
          ))}
        </nav>

        {featured.length > 0 && (
          <section className="mt-8">
            <div className="mb-4 flex items-end justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                  Handpicked for you
                </p>
                <h2 className="mt-1 text-xl font-bold uppercase sm:text-2xl">
                  Featured videos
                </h2>
              </div>
              <span className="text-xs text-muted-foreground">
                {featured.length} featured
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {featured.map((tutorial) => (
                <VideoCard
                  key={tutorial.id}
                  tutorial={tutorial}
                  featuredCard
                />
              ))}
            </div>
          </section>
        )}

        <section className="mt-9">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                From the community
              </p>
              <h2 className="mt-1 text-xl font-bold uppercase sm:text-2xl">
                Explore the feed
              </h2>
            </div>
            <span className="text-sm text-muted-foreground">
              {filtered.length} {filtered.length === 1 ? "video" : "videos"}
            </span>
          </div>

          {feed.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {feed.map((tutorial) => (
                <VideoCard key={tutorial.id} tutorial={tutorial} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border px-6 py-16 text-center">
              <Search className="mx-auto h-8 w-8 text-muted-foreground" />
              <h3 className="mt-4 font-semibold">Nothing found</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Try another search or category.
              </p>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
              You're all caught up. More community videos are coming.
            </p>
          )}
        </section>
      </main>
    </PlatformLayout>
  );
}
