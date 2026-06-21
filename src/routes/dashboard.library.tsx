import { createFileRoute, Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, BookOpen, PlayCircle } from "lucide-react";
import { manuals, tutorials } from "@/lib/mock-data";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/dashboard/library")({
  component: LibraryPage,
});

function LibraryPage() {
  const { user } = useAuth();
  return (
    <div className="space-y-10">
      <div>
        <div className="text-xs uppercase tracking-[0.25em] text-primary">// Your library</div>
        <h1 className="mt-1 font-display text-4xl">Owned & saved</h1>
        <p className="text-muted-foreground">Everything you've purchased, subscribed to, or bookmarked.</p>
      </div>

      <section>
        <div className="mb-4 flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          <h2 className="font-display text-2xl">Manuals</h2>
          {user?.subscribed && <Badge className="bg-primary/15 text-primary hover:bg-primary/15">PRO · Unlimited</Badge>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {manuals.slice(0, user?.subscribed ? 4 : 2).map((m) => (
            <div key={m.id} className="panel overflow-hidden rounded-lg">
              <img src={m.cover} alt="" className="aspect-[3/4] w-full object-cover" />
              <div className="p-4">
                <div className="line-clamp-2 text-sm font-semibold">{m.title}</div>
                <div className="text-xs text-muted-foreground">{m.year}</div>
                <Button size="sm" className="mt-3 w-full"><Download className="h-3 w-3" /> Download PDF</Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center gap-2">
          <PlayCircle className="h-5 w-5 text-primary" />
          <h2 className="font-display text-2xl">Saved tutorials</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tutorials.slice(0, 6).map((t) => (
            <Link key={t.id} to="/tutorials/$id" params={{ id: t.id }} className="panel group overflow-hidden rounded-lg transition hover:border-primary/60">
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
          ))}
        </div>
      </section>
    </div>
  );
}
