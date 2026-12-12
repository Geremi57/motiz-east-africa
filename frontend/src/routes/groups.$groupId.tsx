import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Calendar, Crown, Lock, MapPin, Shield, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CreatePost, PostCard, SidebarBlock, userHandle, type Post } from "@/components/community/feed";
import { useAuth } from "@/lib/auth";
import { api, categoryLabel, compact, fallbackCover, uploadUrl, type Group, type GroupMember } from "@/lib/groups";
import { API_URL } from "@/lib/api";
import { getMockGroup, isMockGroupId } from "@/lib/mock-groups";
import { MockGroupView } from "@/components/community/mock-group-view";
import { PlatformLayout } from "../components/platform-layout";

export const Route = createFileRoute("/groups/$groupId")({
  head: () => ({
    meta: [
      { title: "Group — MotiZ" },
      { name: "description", content: "A MotiZ car community group: posts, members and meetups." },
      { property: "og:title", content: "A car group on MotiZ" },
      { property: "og:description", content: "Join the conversation with this crew on MotiZ." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GroupPage,
});

function GroupPage() {
  const { groupId } = Route.useParams();
  const mock = isMockGroupId(groupId) ? getMockGroup(groupId) : undefined;
  return mock ? <MockGroupView group={mock} /> : <RealGroupPage />;
}

function RealGroupPage() {
  const { groupId } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);

  const canSee = group && (group.visibility === "public" || group.my_role);
  const isMod = group?.my_role === "owner" || group?.my_role === "admin";

  const load = useCallback(async () => {
    try {
      const g = await api<Group>(`/groups/${groupId}`);
      setGroup(g);
      if (g.visibility === "public" || g.my_role) {
        const [m, p] = await Promise.all([
          api<GroupMember[]>(`/groups/${groupId}/members`).catch(() => []),
          api<Post[]>(`/groups/${groupId}/posts`).catch(() => []),
        ]);
        setMembers(m ?? []);
        setPosts(p ?? []);
      } else {
        setPosts([]);
      }
    } catch (e) {
      setError((e as Error).message);
    }
  }, [groupId]);

  useEffect(() => { load(); }, [load]);

  async function toggleJoin() {
    if (!user) return navigate({ to: "/auth" });
    if (!group) return;
    setBusy(true);
    try {
      const g = await api<Group>(`/groups/${group.id}/join`, { method: group.my_role ? "DELETE" : "POST" });
      toast.success(group.my_role ? "You left the group" : `Welcome to ${group.name}!`);
      setGroup(g);
      load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function submitPost(images: File[]) {
    if (!draft.trim() && images.length === 0) return false;
    const fd = new FormData();
    fd.append("content", draft);
    fd.append("group_id", groupId);
    images.forEach((i) => fd.append("images", i));
    const res = await fetch(`${API_URL}/posts`, { method: "POST", credentials: "include", body: fd });
    if (!res.ok) { toast.error("Couldn't post to the group"); return false; }
    setDraft("");
    load();
    return true;
  }

  async function memberAction(m: GroupMember, action: "remove" | "promote" | "demote") {
    try {
      if (action === "remove") {
        await api(`/groups/${groupId}/members/${m.user_id}`, { method: "DELETE" });
      } else {
        await api(`/groups/${groupId}/members/${m.user_id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: action === "promote" ? "admin" : "member" }),
        });
      }
      load();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function deleteGroup() {
    if (!group || !confirm(`Delete ${group.name}? This can't be undone.`)) return;
    try {
      await api(`/groups/${group.id}`, { method: "DELETE" });
      toast.success("Group deleted");
      navigate({ to: "/groups" });
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  if (error) {
    return (
      <Shell>
        <div className="panel mx-auto mt-16 max-w-lg rounded-xl p-10 text-center">
          <h1 className="font-display text-3xl">Group not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <Button asChild className="mt-5"><Link to="/groups">Browse groups</Link></Button>
        </div>
      </Shell>
    );
  }

  if (!group) {
    return (
      <Shell>
        <Skeleton className="h-64 w-full rounded-none" />
        <div className="mx-auto max-w-7xl space-y-4 px-4 py-8"><Skeleton className="h-10 w-1/3" /><Skeleton className="h-40" /></div>
      </Shell>
    );
  }

  return (
    <Shell>
      <PlatformLayout>
      {/* Cover */}
      <section className="relative">
        <div className="relative h-48 overflow-hidden md:h-72">
          <img src={uploadUrl(group.cover) ?? fallbackCover(group.id)} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        </div>
        <div className="mx-auto max-w-7xl px-4">
          <div className="relative -mt-16 flex flex-col gap-4 md:-mt-20 md:flex-row md:items-end">
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border-4 border-background bg-secondary md:h-32 md:w-32">
              {group.avatar ? <img src={uploadUrl(group.avatar)} alt="" className="h-full w-full object-cover" /> : (
                <div className="flex h-full w-full items-center justify-center font-display text-5xl text-primary">{group.name[0]?.toUpperCase()}</div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <Link to="/groups" className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.2em] text-primary">
                <ArrowLeft className="h-3 w-3" /> {categoryLabel(group.category)}
              </Link>
              <h1 className="mt-1 font-display text-4xl leading-none md:text-6xl">{group.name}</h1>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Users className="h-4 w-4" />{compact(group.member_count)} members</span>
                {group.location && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{group.location}</span>}
                <span className="flex items-center gap-1">{group.visibility === "private" ? <><Lock className="h-4 w-4" />Private</> : "Public group"}</span>
              </div>
            </div>
            <div className="flex gap-2 pb-1">
              {group.my_role === "owner" ? (
                <Button variant="outline" onClick={deleteGroup}><Trash2 className="h-4 w-4" />Delete</Button>
              ) : (
                <Button onClick={toggleJoin} disabled={busy} variant={group.my_role ? "outline" : "default"} size="lg">
                  {group.my_role ? "Leave group" : "Join group"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-5">
          {!canSee ? (
            <div className="panel rounded-xl p-10 text-center">
              <Lock className="mx-auto h-8 w-8 text-primary" />
              <h2 className="mt-3 font-display text-3xl">Members only</h2>
              <p className="mt-2 text-sm text-muted-foreground">Join this group to see what the crew is talking about.</p>
            </div>
          ) : (
            <>
              {group.my_role && <CreatePost value={draft} onChange={setDraft} onSubmit={submitPost} />}
              {posts === null ? <Skeleton className="h-48 rounded-xl" /> : posts.length === 0 ? (
                <div className="panel rounded-xl p-10 text-center">
                  <h2 className="font-display text-3xl">No posts yet</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {group.my_role ? "Kick things off — share your ride, a meet plan or a question." : "Join to start the first conversation."}
                  </p>
                </div>
              ) : posts.map((p) => <PostCard key={p.id} post={p} />)}
            </>
          )}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
          <SidebarBlock icon={<Users className="h-4 w-4" />} title="About">
            <p className="whitespace-pre-line text-sm text-muted-foreground">{group.description || "No description yet."}</p>
            <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" /> Started {new Date(group.created_at).toLocaleDateString(undefined, { month: "short", year: "numeric" })}
            </div>
          </SidebarBlock>
          {canSee && (
            <SidebarBlock icon={<Shield className="h-4 w-4" />} title={`Members · ${members.length}`}>
              <ul className="max-h-96 space-y-3 overflow-y-auto">
                {members.map((m) => (
                  <li key={m.user_id} className="flex items-center gap-3">
                    <Link to="/profile/$username" params={{ username: userHandle(m) }} className="flex min-w-0 flex-1 items-center gap-3">
                      <Avatar className="h-9 w-9">
                        {m.avatar && <AvatarImage src={uploadUrl(m.avatar)} />}
                        <AvatarFallback>{m.firstName?.[0]}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 text-sm">
                        <div className="flex items-center gap-1 truncate font-medium">
                          {m.firstName} {m.lastName}
                          {m.role === "owner" && <Crown className="h-3.5 w-3.5 text-primary" />}
                          {m.role === "admin" && <Shield className="h-3.5 w-3.5 text-primary" />}
                        </div>
                        <div className="truncate text-xs capitalize text-muted-foreground">{m.role}</div>
                      </div>
                    </Link>
                    {isMod && m.role !== "owner" && m.user_id !== user?.id && (
                      <div className="flex gap-1 text-xs">
                        {group.my_role === "owner" && (
                          <button className="text-muted-foreground hover:text-primary" onClick={() => memberAction(m, m.role === "admin" ? "demote" : "promote")}>
                            {m.role === "admin" ? "Demote" : "Make admin"}
                          </button>
                        )}
                        <button className="ml-2 text-muted-foreground hover:text-destructive" onClick={() => memberAction(m, "remove")}>Remove</button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </SidebarBlock>
          )}
        </aside>
      </div>
      </PlatformLayout>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
