import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import {
  Upload,
  Eye,
  DollarSign,
  Star,
  TrendingUp,
  PlayCircle,
  BookOpen,
  Users,
  CheckCircle,
  Clock3,
  XCircle,
  Activity,
  MessageSquare,
} from "lucide-react";
import { manuals, reviews } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/")({
  component: Overview,
});

function Overview() {
  const { user } = useAuth();
  if (!user) return null;

  if (user.role === "mechanic") return <MechanicOverview />;
  if (user.role === "admin") return <AdminOverview />;
  return <CustomerOverview />;
}

function StatCard({
  label,
  value,
  delta,
  icon: Icon,
}: {
  label: string;
  value: string;
  delta?: string;
  icon: typeof Eye;
}) {
  return (
    <div className="panel rounded-lg p-5">
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-widest text-muted-foreground">{label}</div>
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div className="mt-2 font-display text-4xl">{value}</div>
      {delta && (
        <div className="mt-1 flex items-center gap-1 text-xs text-primary">
          <TrendingUp className="h-3 w-3" /> {delta}
        </div>
      )}
    </div>
  );
}

type Tutorial = {
  id: string;
  title: string;
  description: string;
  video_url: string;
  thumbnail: string;
  make: string;
  model: string;
  year: number;
  difficulty: string;
  estimated_time: number;
  status: string;
  created_at: string;
};

function formatDuration(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function MechanicOverview() {
  const { user } = useAuth();
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);

  useEffect(() => {
  fetch("http://localhost:8080/tutorials/me", {
    credentials: "include",
  })
    .then((res) => res.json())
    .then((data) => setTutorials(data))
    .catch(console.error);
}, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.25em] text-primary">// Dashboard</div>
          <h1 className="mt-1 font-display text-4xl">Welcome back, {user?.firstname.split(" ")[0]}.</h1>
          <p className="text-muted-foreground">Here's how your shop's been doing.</p>
        </div>
        <Button asChild size="lg">
          <Link to="/dashboard/upload"><Upload className="h-4 w-4" /> Upload new</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Views (30d)" value="48.2K" delta="+18% vs last month" icon={Eye} />
        <StatCard label="Revenue (30d)" value="$3,420" delta="+24%" icon={DollarSign} />
        <StatCard label="Avg rating" value="4.9★" delta="312 reviews" icon={Star} />
        <StatCard label="Subscribers" value="1,284" delta="+96 this week" icon={Users} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="panel rounded-lg p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">Your tutorials</h2>
            <Link to="/dashboard/content" className="text-sm text-primary hover:underline">Manage all →</Link>
          </div>
          <div className="mt-4 divide-y divide-border">
  {tutorials?.length > 0 ? (
    tutorials.slice(0, 4).map((t) => (
     <Link
  key={t.id}
  to="/tutorials/$id"
  params={{ id: t.id }}
  className="flex items-center gap-4 py-3 transition hover:bg-muted/30 rounded-lg"
>
        <video
          src={`http://localhost:8080${t.video_url}`}
          className="h-14 w-24 rounded object-cover"
          muted
        />

        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium">{t.title}</div>
          <div className="text-xs text-muted-foreground">
            {t.make} {t.model} {t.year}
          </div>
        </div>
        

<span>{formatDuration(t.estimated_time)}</span>
        <Badge>{t.status}</Badge>
      </Link>
    ))
  ) : (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Upload className="mb-4 h-10 w-10 text-muted-foreground" />

      <h3 className="text-lg font-semibold">
        You haven't uploaded any tutorials yet
      </h3>

      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Upload your first repair tutorial and start building your audience.
      </p>

      <Button asChild className="mt-6">
        <Link to="/dashboard/upload">
          <Upload className="mr-2 h-4 w-4" />
          Upload your first tutorial
        </Link>
      </Button>
    </div>
  )}
</div>
        </section>

        <section className="panel rounded-lg p-6">
          <h2 className="font-display text-2xl">Latest reviews</h2>
          <div className="mt-4 space-y-4">
            {reviews.slice(0, 3).map((r) => (
              <div key={r.id} className="border-b border-border pb-4 last:border-0">
                <div className="flex items-center gap-1 text-primary">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} className="h-3 w-3 fill-current" />
                  ))}
                </div>
                <p className="mt-1 text-sm">"{r.body}"</p>
                <div className="mt-1 text-xs text-muted-foreground">{r.author} · {r.date}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function CustomerOverview() {
  const { user, toggleSubscription } = useAuth();
  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs uppercase tracking-[0.25em] text-primary">// Garage</div>
        <h1 className="mt-1 font-display text-4xl">Hey {user?.firstname.split(" ")[0]}.</h1>
        <p className="text-muted-foreground">Your saved fixes and manuals live here.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Saved tutorials" value="12" icon={PlayCircle} />
        <StatCard label="Manuals owned" value="3" icon={BookOpen} />
        <StatCard label="Reviews written" value="8" icon={Star} />
      </div>

      <div className="panel flex flex-col gap-4 rounded-lg p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <Badge className="bg-primary/15 text-primary hover:bg-primary/15">PRO STATUS</Badge>
          <h2 className="mt-2 font-display text-2xl">
            {user?.subscribed ? "You're on Pro." : "Unlock the full library."}
          </h2>
          <p className="text-sm text-muted-foreground">
            {user?.subscribed
              ? "Every manual and pro-only tutorial is available to you."
              : "$19/mo for unlimited manuals and pro tutorials. Cancel anytime."}
          </p>
        </div>
        <Button size="lg" onClick={toggleSubscription}>
          {user?.subscribed ? "Cancel subscription" : "Start Pro trial"}
        </Button>
      </div>

      <section>
        <h2 className="font-display text-2xl">Recently watched</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* {tutorials.slice(0, 3).map((t) => (
            <Link
              key={t.id}
              to="/tutorials/$id"
              params={{ id: t.id }}
              className="panel group overflow-hidden rounded-lg transition hover:border-primary/60"
            >
              <div className="relative aspect-video">
                <img src={t.thumbnail} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-2 right-2 rounded bg-background/80 px-2 py-0.5 font-mono text-xs">{t.duration}</div>
              </div>
              <div className="p-3">
                <div className="line-clamp-2 text-sm font-medium group-hover:text-primary">{t.title}</div>
                <div className="mt-1 text-xs text-muted-foreground">{t.mechanic}</div>
              </div>
            </Link>
          ))} */}
        </div>
      </section>
    </div>
  );
}

function AdminOverview() {
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [processing, setProcessing] = useState<string | null>(null);

  const [stats, setStats] = useState({
  mechanics: 0,
  pending: 0,
  published: 0,
  rejected: 0,
});

useEffect(() => {
  fetch("http://localhost:8080/admin/dashboard/stats", {
    credentials: "include",
  })
    .then((r) => r.json())
    .then(setStats)
    .catch(console.error);
}, []);

useEffect(() => {
  fetch("http://localhost:8080/admin/tutorials", {
    credentials: "include",
  })
    .then((res) => res.json())
    .then((data) =>
  setTutorials(
    data.filter((t: Tutorial) => t.status === "pending")
  )
)
    .catch(console.error);
}, []);

const updateTutorialStatus = async (
  id: string,
  status: "published" | "rejected"
) => {
  try {
    const response = await fetch(
      `http://localhost:8080/admin/tutorials/${id}/status`,
      {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to update tutorial");
    }

    setTutorials((prev) => prev.filter((t) => t.id !== id));
    toast.success(
  status === "published"
    ? "Tutorial approved"
    : "Tutorial rejected"
);
  } catch (err) {
    console.error(err);
  }
};


  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs uppercase tracking-[0.25em] text-primary">// Admin</div>
        <h1 className="mt-1 font-display text-4xl">Platform health</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
       <StatCard
  label="Mechanics"
  value={stats.mechanics}
  icon={Users}
/>

<StatCard
  label="Pending Tutorials"
  value={stats.pending}
  icon={Activity}
/>

<StatCard
  label="Published Tutorials"
  value={stats.published}
  icon={CheckCircle}
/>

<StatCard
  label="Rejected Tutorials"
  value={stats.rejected}
  icon={XCircle}
/>
      </div>
      <div className="panel rounded-lg p-6">
        <h2 className="font-display text-2xl">Verification queue</h2>
        <div className="mt-4 divide-y divide-border">
          <div className="mt-4 divide-y divide-border">
  {tutorials.map((t) => (
    // console.log(t.video_url)
    <div
      key={t.id}
      className="flex items-center justify-between py-4"
    >
        <Link
  key={t.id}
  to="/admin/tutorials/$id"
  params={{ id: t.id }}
  className="flex items-center gap-4 py-3 transition hover:bg-muted/30 rounded-lg"
>
      <div>
        <h3 className="font-medium">{t.title}</h3>
        <video
          src={`http://localhost:8080/${t.video_url}`}
          className="h-14 w-24 rounded object-cover"
          muted
        />

        <p className="text-sm text-muted-foreground">
          {t.make} {t.model} {t.year}
        </p>

        <Badge>{t.status}</Badge>
      </div>
      </Link>

      <div className="flex gap-2">
        <Button
  size="sm"
  onClick={() => updateTutorialStatus(t.id, "published")}
>
  Approve
</Button>

        <Button
  size="sm"
  variant="destructive"
  onClick={() => updateTutorialStatus(t.id, "rejected")}
>
  Reject
</Button>
      </div>
    </div>
  ))}
</div>
        </div>
      </div>
      <div className="panel rounded-lg p-6">
        <h2 className="font-display text-2xl">Top manuals (revenue)</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {manuals.slice(0, 4).map((m) => (
            <div key={m.id} className="flex items-center gap-4 rounded-md border border-border p-3">
              <img src={m.cover} alt="" className="h-16 w-12 rounded object-cover" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{m.title}</div>
                <div className="text-xs text-muted-foreground">{m.downloads.toLocaleString()} dl · ${(m.downloads * m.price * 0.2 / 1000).toFixed(1)}K rev</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
