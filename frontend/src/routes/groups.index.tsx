import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Search, Users } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { GroupCard } from "@/components/community/group-card";
import { useAuth } from "@/lib/auth";
import { mockGroupsList } from "@/lib/mock-groups";
import { api, GROUP_CATEGORIES, type Group } from "@/lib/group";
import { PlatformLayout } from "../components/platform-layout";


export const Route = createFileRoute("/groups/")({
  head: () => ({
    meta: [
      { title: "Groups — MotiZ" },
      { name: "description", content: "Find your crew: city car scenes, brand clubs, 4x4 overlanders, builders and road-trippers across East Africa." },
      { property: "og:title", content: "MotiZ Groups — Find your people" },
      { property: "og:description", content: "Car clubs, scenes and crews across East Africa, all in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GroupsPage,
});

function GroupsPage() {
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [mine, setMine] = useState(false);
  const [groups, setGroups] = useState<Group[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const t = setTimeout(() => {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (category) params.set("category", category);
      if (mine) params.set("mine", "1");
      setError("");
      api<Group[]>(`/groups?${params}`)
        .then((g) => setGroups(g?.length ? g : mockGroupsList({ q, category, mine })))
        .catch(() => setGroups(mockGroupsList({ q, category, mine })));
    }, 250);
    return () => clearTimeout(t);
  }, [q, category, mine]);

  const chip = (active: boolean) =>
    `rounded-md border px-4 py-1.5 text-sm whitespace-nowrap transition ${
      active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
    }`;

  return (
    <PlatformLayout>
      <section className="border-b border-border bg-card/40">
        <div className="mx-auto max-w-7xl px-4 py-10 md:py-14">
          <div className="text-xs uppercase tracking-[0.25em] text-primary">// Groups</div>
          <div className="mt-2 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="font-display text-4xl md:text-6xl">Find your people.</h1>
              <p className="mt-3 max-w-2xl text-muted-foreground">
                The Nairobi Subaru crew, the Kampala 4x4 lot, the Dar classics guys — every scene has a home here.
              </p>
            </div>
            {user ? (
              <Button asChild size="lg"><Link to="/groups/new"><Plus className="h-4 w-4" />Start a group</Link></Button>
            ) : (
              <Button asChild size="lg" variant="outline"><Link to="/auth" search={{ mode: "signin" } as never}>Sign in to start a group</Link></Button>
            )}
          </div>
          <div className="relative mt-6 max-w-2xl">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search groups, cities, models..." className="h-12 pl-11" />
          </div>
          <div className="-mx-4 mt-6 overflow-x-auto px-4">
            <div className="flex min-w-max gap-2 pb-1">
              <button className={chip(!category && !mine)} onClick={() => { setCategory(""); setMine(false); }}>All</button>
              {user && <button className={chip(mine)} onClick={() => setMine((m) => !m)}>My groups</button>}
              {GROUP_CATEGORIES.map((c) => (
                <button key={c.value} className={chip(category === c.value)} onClick={() => setCategory(category === c.value ? "" : c.value)}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8">
        {error && <div className="panel mb-6 rounded-xl p-4 text-sm text-destructive">Couldn't load groups: {error}</div>}
        {groups === null ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
          </div>
        ) : groups.length === 0 ? (
          <div className="panel mx-auto max-w-lg rounded-xl p-10 text-center">
            <Users className="mx-auto h-10 w-10 text-primary" />
            <h2 className="mt-4 font-display text-3xl">No groups here yet</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {mine ? "You haven't joined any groups. Browse all and find your crew." : "Be the first — start the group your scene has been missing."}
            </p>
            {user && <Button asChild className="mt-5"><Link to="/groups/new">Start a group</Link></Button>}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {groups.map((g) => (
  <GroupCard key={g.id} group={g} />
))}
          </div>
        )}
      </main>
      
      </PlatformLayout>
  );
}
