import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, ImagePlus, Lock, Globe } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PlatformLayout } from "../components/platform-layout";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { api, GROUP_CATEGORIES, type Group } from "@/lib/groups";

export const Route = createFileRoute("/groups/new")({
  head: () => ({
    meta: [
      { title: "Start a group — MotiZ" },
      { name: "description", content: "Start a car club, scene or crew on MotiZ and bring your people together." },
      { property: "og:title", content: "Start a group on MotiZ" },
      { property: "og:description", content: "Give your car scene a home on MotiZ." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NewGroup,
});

function NewGroup() {
  const { user, loading } = useAuth() as ReturnType<typeof useAuth> & { loading?: boolean };
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("scene");
  const [location, setLocation] = useState("");
  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [cover, setCover] = useState<File | null>(null);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [user, loading, navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 3) return toast.error("Give your group a name (3+ characters).");
    setBusy(true);
    const fd = new FormData();
    fd.append("name", name.trim());
    fd.append("description", description.trim());
    fd.append("category", category);
    fd.append("location", location.trim());
    fd.append("visibility", visibility);
    if (cover) fd.append("cover", cover);
    if (avatar) fd.append("avatar", avatar);
    try {
      const g = await api<Group>("/groups", { method: "POST", body: fd });
      toast.success("Group created — invite your crew!");
      navigate({ to: "/groups/$groupId", params: { groupId: String(g.id) } });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const coverPreview = cover ? URL.createObjectURL(cover) : null;

  return (
   <PlatformLayout>
      <main className="mx-auto max-w-3xl px-4 py-10">
        <Link to="/groups" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> All groups
        </Link>
        <h1 className="mt-4 font-display text-4xl md:text-5xl">Start a group</h1>
        <p className="mt-2 text-muted-foreground">Every great scene started with a few people and a meeting spot.</p>

        <form onSubmit={submit} className="panel mt-8 space-y-6 rounded-xl p-5 md:p-7">
          <label className="relative flex aspect-[16/6] cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-dashed border-border bg-secondary/40 hover:border-primary/50">
            {coverPreview ? (
              <img src={coverPreview} alt="" className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <span className="flex items-center gap-2 text-sm text-muted-foreground"><ImagePlus className="h-5 w-5" />Add a cover photo</span>
            )}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setCover(e.target.files?.[0] ?? null)} />
          </label>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="name">Group name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nairobi Subaru Owners" maxLength={80} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">City / region</Label>
              <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Nairobi, Kenya" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="avatar">Group icon (optional)</Label>
              <Input id="avatar" type="file" accept="image/*" onChange={(e) => setAvatar(e.target.files?.[0] ?? null)} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="desc">What's this group about?</Label>
              <Textarea id="desc" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Monthly meets, weekend drives, honest advice on parts…" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Category</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {GROUP_CATEGORIES.map((c) => (
                <button type="button" key={c.value} onClick={() => setCategory(c.value)}
                  className={`rounded-lg border p-3 text-left transition ${category === c.value ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"}`}>
                  <div className="text-sm font-semibold">{c.label}</div>
                  <div className="text-xs text-muted-foreground">{c.blurb}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Who can see posts?</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {([["public", Globe, "Public", "Anyone can see and join"], ["private", Lock, "Private", "Only members see posts"]] as const).map(([v, Icon, t, d]) => (
                <button type="button" key={v} onClick={() => setVisibility(v)}
                  className={`flex items-start gap-3 rounded-lg border p-3 text-left transition ${visibility === v ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"}`}>
                  <Icon className="mt-0.5 h-4 w-4 text-primary" />
                  <div><div className="text-sm font-semibold">{t}</div><div className="text-xs text-muted-foreground">{d}</div></div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button asChild variant="ghost" type="button"><Link to="/groups">Cancel</Link></Button>
            <Button type="submit" disabled={busy}>{busy ? "Creating…" : "Create group"}</Button>
          </div>
        </form>
      </main>
      </PlatformLayout>
  );
}
