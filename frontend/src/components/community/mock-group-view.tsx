import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  ArrowLeft, BadgeCheck, Calendar, Check, Crown, Heart, Lock, MapPin, MessageCircle, MoreHorizontal,
  Pin, Send, Shield, ShieldCheck, UserMinus, Users,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/auth";
import { categoryLabel, compact } from "@/lib/groups";
import { formatRelativeTime } from "@/utils/formatTime";
import {
  getMockGroupMembers, getMockGroupPosts,
  type MockGroup, type MockGroupComment, type MockGroupMember, type MockGroupPost, type MockPerson,
} from "@/lib/mock-groups";

import { GroupImage } from "./group-image";
import { readGroupPreview, saveGroupPreview } from "@/lib/group-preview-storage";

type Tab = "posts" | "members" | "about";
const handle = (p: { firstName: string; lastName: string }) =>
  `${p.firstName}${p.lastName}`.toLowerCase().replace(/[^a-z0-9]/g, "") || "me";

const nextId = () => Date.now() * 1000 + Math.floor(Math.random() * 1000);

function Person({ p, size = "h-9 w-9" }: { p: { firstName: string; lastName: string; avatar?: string | null }; size?: string }) {
  return (
    <Link to="/profile/$username" params={{ username: handle(p) }} className="shrink-0">
      <Avatar className={size}>
        <AvatarImage src={p.avatar ?? undefined} alt={`${p.firstName} ${p.lastName}`} />
        <AvatarFallback>{p.firstName[0]}</AvatarFallback>
      </Avatar>
    </Link>
  );
}

function Name({ p }: { p: { firstName: string; lastName: string } }) {
  return (
    <Link to="/profile/$username" params={{ username: handle(p) }} className="font-semibold hover:text-primary">
      {p.firstName} {p.lastName}
    </Link>
  );
}

export function MockGroupView({ group: initial }: { group: MockGroup }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [group, setGroup] = useState(initial);
  const [tab, setTab] = useState<Tab>("posts");
  const [posts, setPosts] = useState<MockGroupPost[]>(() => getMockGroupPosts(initial.id));
  const [members, setMembers] = useState<MockGroupMember[]>(() => getMockGroupMembers(initial.id));
  const [draft, setDraft] = useState("");
  const [requested, setRequested] = useState(false);
  const [readyAccount, setReadyAccount] = useState("");
  const account = String(user?.id ?? "visitor");
  useEffect(() => {
    const saved = readGroupPreview(initial.id, account);
    setGroup(saved?.group ?? initial);
    setPosts(saved?.posts ?? getMockGroupPosts(initial.id));
    setMembers(saved?.members ?? getMockGroupMembers(initial.id));
    setRequested(saved?.requested ?? false);
    setReadyAccount(account);
  }, [initial, account]);
  useEffect(() => {
    if (readyAccount !== account) return;
    try { saveGroupPreview(account, { group, posts, members, requested }); }
    catch { toast.error("Device storage is full. These demo changes could not be saved."); }
  }, [account, readyAccount, group, posts, members, requested]);

  const me: MockPerson = useMemo(() => ({
    id: Number(user?.id ?? 0) || 1,
    firstName: user?.firstname ?? "You",
    lastName: "",
    avatar: (user as { avatar?: string } | null)?.avatar ?? "",
    location: "",
    role: user?.role ?? "Driver",
  }), [user]);

  const role = user ? group.my_role : "";
  const isMember = !!role;
  const isMod = role === "owner" || role === "admin";
  const canSee = group.visibility === "public" || isMember;

  function toggleJoin() {
    if (!user) return navigate({ to: "/auth", search: { mode: "signin", redirect: `/groups/${group.id}` } as never });
    if (role === "owner") return toast.error("Owners can't leave their own group. Hand it over first.");
    if (!isMember && group.visibility === "private") {
      setRequested((r) => !r);
      toast(requested ? "Join request cancelled" : "Join request saved for this demo");
      return;
    }
    if (isMember) {
      setGroup((g) => ({ ...g, my_role: "", member_count: g.member_count - 1 }));
      setMembers((m) => m.filter((x) => x.user_id !== me.id));
      toast("You left " + group.name);
    } else {
      setGroup((g) => ({ ...g, my_role: "member", member_count: g.member_count + 1 }));
      setMembers((m) => [...m, {
        user_id: me.id, firstName: me.firstName, lastName: me.lastName, avatar: me.avatar, user_role: me.role,
        role: "member", joined_at: new Date().toISOString(), location: "",
      }]);
      toast.success(`Welcome to ${group.name}!`);
    }
  }

  function submitPost() {
    if (!draft.trim() || !isMember) return;
    setPosts((p) => [{
      id: nextId(), group_id: group.id, user: me, content: draft.trim(), images: [],
      created_at: new Date().toISOString(), likes: 0, comments: [],
    }, ...p]);
    setGroup((g) => ({ ...g, post_count: g.post_count + 1 }));
    setDraft("");
    toast.success("Posted to " + group.name);
  }

  function memberAction(m: MockGroupMember, action: "remove" | "promote" | "demote") {
    if (m.user_id === me.id || m.role === "owner" || !(role === "owner" || (role === "admin" && m.role === "member" && action === "remove"))) return;
    if (action === "remove") {
      setMembers((list) => list.filter((x) => x.user_id !== m.user_id));
      setGroup((g) => ({ ...g, member_count: g.member_count - 1 }));
      toast(`${m.firstName} removed from the group`);
    } else {
      const r = action === "promote" ? "admin" : "member";
      setMembers((list) => list.map((x) => (x.user_id === m.user_id ? { ...x, role: r } : x)));
      toast.success(action === "promote" ? `${m.firstName} is now an admin` : `${m.firstName} is a member again`);
    }
  }

  const admins = members.filter((m) => m.role !== "member");
  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "posts", label: "Posts", count: posts.length },
    { id: "members", label: "Members", count: members.length },
    { id: "about", label: "About" },
  ];

  return (
    <div className="min-h-screen">
      <SiteHeader />

      {/* COVER */}
      <section className="relative">
        <div className="relative h-56 overflow-hidden sm:h-72 lg:h-[26rem]">
          <GroupImage src={group.cover ?? ""} alt={`${group.name} cover`} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/10" />
          <Link to="/groups" className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-md border border-border/60 bg-background/70 px-3 py-1.5 text-sm backdrop-blur hover:text-primary">
            <ArrowLeft className="h-4 w-4" /> All groups
          </Link>
          <div className="absolute right-4 top-4 rounded border border-primary/40 bg-background/70 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-primary backdrop-blur">
            Demo · saved on device
          </div>
        </div>

        <div className="relative mx-auto -mt-24 max-w-7xl px-4 sm:-mt-28">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="flex min-w-0 items-end gap-4">
              <GroupImage src={group.avatar ?? ""} alt="" className="h-20 w-20 shrink-0 rounded-xl border-2 border-primary/60 object-cover shadow-lg sm:h-28 sm:w-28" />
              <div className="min-w-0 pb-1">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-primary">
                  <span>{categoryLabel(group.category)}</span>
                  <span className="text-muted-foreground">/</span>
                  <span className="inline-flex items-center gap-1 text-muted-foreground"><MapPin className="h-3 w-3" />{group.location}</span>
                  {group.visibility === "private" && <span className="inline-flex items-center gap-1 text-muted-foreground"><Lock className="h-3 w-3" />Private</span>}
                </div>
                <h1 className="mt-1 break-words font-graffiti text-2xl leading-tight sm:text-4xl lg:text-5xl">{group.name}</h1>
                <p className="mt-2 font-graffiti text-base text-primary/90 sm:text-lg">{group.tagline}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {role === "owner" && <span className="inline-flex items-center gap-1.5 rounded-md border border-primary/40 bg-primary/10 px-3 py-2 text-sm font-semibold text-primary"><Crown className="h-4 w-4" />You own this group</span>}
              {role === "admin" && <span className="inline-flex items-center gap-1.5 rounded-md border border-primary/40 bg-primary/10 px-3 py-2 text-sm font-semibold text-primary"><Shield className="h-4 w-4" />Admin</span>}
              {role !== "owner" && (
                <Button size="lg" variant={isMember ? "outline" : "default"} onClick={toggleJoin} className="min-w-36 transition-all">
                  {isMember ? <><Check className="h-4 w-4" />Leave group</> : group.visibility === "private" ? requested ? "Cancel request" : "Request to join" : "Join group"}
                </Button>
              )}
            </div>
          </div>

          {/* stat rail */}
          <dl className="mt-6 grid grid-cols-3 divide-x divide-border border-y border-border">
            {[
              ["Members", compact(group.member_count)],
              ["Posts", compact(group.post_count)],
              ["Last active", group.last_post_at ? formatRelativeTime(group.last_post_at) : "—"],
            ].map(([k, v]) => (
              <div key={k} className="px-3 py-3 sm:px-5">
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{k}</dt>
                <dd className="mt-1 font-display text-2xl sm:text-3xl">{v}</dd>
              </div>
            ))}
          </dl>

          {/* tabs */}
          <div role="tablist" className="mt-2 flex gap-1 overflow-x-auto border-b border-border">
            {tabs.map((t) => (
              <button
                key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
                className={`relative px-4 py-3 text-sm font-semibold transition-colors ${tab === t.id ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                {t.label}{t.count !== undefined && <span className="ml-1.5 text-xs text-muted-foreground">{t.count}</span>}
                <span className={`absolute inset-x-3 -bottom-px h-0.5 bg-primary transition-transform ${tab === t.id ? "scale-x-100" : "scale-x-0"}`} />
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <main className="min-w-0 space-y-5">
          {!canSee ? (
            <div className="panel rounded-xl p-10 text-center">
              <Lock className="mx-auto h-10 w-10 text-primary" />
              <h2 className="mt-4 font-graffiti text-3xl">Members only</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">This crew keeps its garage doors closed. Request to join and an admin will let you in.</p>
            </div>
          ) : tab === "posts" ? (
            <>
              {isMember ? (
                <div className="panel rounded-xl p-4">
                  <div className="flex gap-3">
                    <Avatar className="h-10 w-10"><AvatarImage src={me.avatar} /><AvatarFallback>{me.firstName[0]}</AvatarFallback></Avatar>
                    <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`Share something with ${group.name}…`} className="min-h-20 resize-none" aria-label="Write a post" />
                  </div>
                  <div className="mt-3 flex justify-end"><Button onClick={submitPost} disabled={!draft.trim()}><Send className="h-4 w-4" />Post</Button></div>
                </div>
              ) : (
                <div className="panel flex flex-col items-start justify-between gap-3 rounded-xl p-4 sm:flex-row sm:items-center">
                  <p className="text-sm text-muted-foreground">Join the crew to post, comment and get invited to meets.</p>
                  <Button onClick={toggleJoin}>Join group</Button>
                </div>
              )}
              {posts.length === 0 ? (
                <div className="panel rounded-xl p-10 text-center">
                  <h2 className="font-graffiti text-3xl">Quiet garage</h2>
                  <p className="mt-2 text-sm text-muted-foreground">No posts yet. Start the first conversation.</p>
                </div>
              ) : posts.map((p) => (
                <GroupPost key={p.id} post={p} me={me} canComment={isMember}
                  onChange={(np) => setPosts((list) => list.map((x) => (x.id === np.id ? np : x)))}
                  onDelete={isMod || p.user.id === me.id ? () => { setPosts((l) => l.filter((x) => x.id !== p.id)); toast("Post removed"); } : undefined}
                />
              ))}
            </>
          ) : tab === "members" ? (
            <MembersList members={members} myRole={role} meId={me.id} onAction={memberAction} />
          ) : (
            <AboutPanel group={group} admins={admins} />
          )}
        </main>

        <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
          <div className="panel rounded-xl p-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">About the crew</div>
            <p className="mt-2 line-clamp-5 text-sm text-muted-foreground">{group.description}</p>
            <button onClick={() => setTab("about")} className="mt-3 text-sm font-semibold text-primary hover:underline">Rules & details →</button>
          </div>
          <div className="panel rounded-xl p-5">
            <div className="flex items-center justify-between">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">Who's here</div>
              <button onClick={() => setTab("members")} className="text-xs text-muted-foreground hover:text-primary">See all</button>
            </div>
            <div className="mt-3 flex -space-x-2">
              {members.slice(0, 8).map((m) => (
                <Avatar key={m.user_id} className="h-9 w-9 border-2 border-background">
                  <AvatarImage src={m.avatar ?? undefined} alt={`${m.firstName} ${m.lastName}`} />
                  <AvatarFallback>{m.firstName[0]}</AvatarFallback>
                </Avatar>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">{compact(group.member_count)} members across {new Set(members.map((m) => m.location).filter(Boolean)).size} cities</p>
          </div>
        </aside>
      </div>
      <SiteFooter />
    </div>
  );
}

// ---------- post ----------
function GroupPost({ post, me, canComment, onChange, onDelete }: {
  post: MockGroupPost; me: MockPerson; canComment: boolean;
  onChange: (p: MockGroupPost) => void; onDelete?: () => void;
}) {
  const [liked, setLiked] = useState(false);
  const [open, setOpen] = useState(post.comments.length > 0 && post.comments.length <= 2);
  const [text, setText] = useState("");
  const total = countAll(post.comments);

  function addComment(parentId: number | null, content: string) {
    if (!canComment) return;
    const c: MockGroupComment = { id: nextId(), user: me, content, created_at: new Date().toISOString(), likes: 0, replies: [] };
    const insert = (list: MockGroupComment[]): MockGroupComment[] =>
      list.map((x) => (x.id === parentId ? { ...x, replies: [...x.replies, c] } : { ...x, replies: insert(x.replies) }));
    onChange({ ...post, comments: parentId === null ? [...post.comments, c] : insert(post.comments) });
  }

  return (
    <article id={`post-${post.id}`} className="panel scroll-mt-28 overflow-hidden rounded-xl">
      <header className="flex items-start gap-3 p-4">
        <Person p={post.user} size="h-10 w-10" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 text-sm">
            <Name p={post.user} />
            {post.user.role === "Verified Mechanic" && <BadgeCheck className="h-4 w-4 text-primary" aria-label="Verified" />}
            <span className="text-xs text-muted-foreground">{post.user.role}</span>
          </div>
          <div className="text-xs text-muted-foreground">
            {post.user.location && `${post.user.location} · `}{formatRelativeTime(post.created_at)}
          </div>
        </div>
        {post.pinned && <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.2em] text-primary"><Pin className="h-3 w-3" />Pinned</span>}
        {post.tag && <span className="rounded border border-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{post.tag}</span>}
        {onDelete && (
          <DropdownMenu>
            <DropdownMenuTrigger aria-label="Post options" className="rounded p-1 text-muted-foreground hover:text-foreground"><MoreHorizontal className="h-4 w-4" /></DropdownMenuTrigger>
            <DropdownMenuContent align="end"><DropdownMenuItem onClick={onDelete} className="text-destructive">Remove post</DropdownMenuItem></DropdownMenuContent>
          </DropdownMenu>
        )}
      </header>
      <p className="whitespace-pre-line px-4 pb-3 text-[15px] leading-relaxed">{post.content}</p>
      {post.images.length > 0 && (
        <div className={`grid gap-0.5 ${post.images.length > 1 ? "grid-cols-2" : ""}`}>
          {post.images.map((src, i) => (
            <GroupImage key={i} src={src} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
          ))}
        </div>
      )}
      <div className="flex items-center gap-1 border-t border-border px-2 py-1.5 text-sm">
        <button onClick={() => setLiked((l) => !l)} aria-pressed={liked}
          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 transition-colors hover:bg-secondary ${liked ? "text-primary" : "text-muted-foreground"}`}>
          <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />{post.likes + (liked ? 1 : 0)}
        </button>
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open}
          className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-muted-foreground hover:bg-secondary">
          <MessageCircle className="h-4 w-4" />{total} {total === 1 ? "comment" : "comments"}
        </button>
      </div>
      {open && (
        <div className="space-y-4 border-t border-border bg-background/40 p-4">
          {post.comments.map((c) => <CommentNode key={c.id} c={c} depth={0} canReply={canComment} onReply={addComment} />)}
          {canComment ? (
            <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) { addComment(null, text.trim()); setText(""); } }} className="flex gap-2">
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a comment…" aria-label="Add a comment"
                className="h-10 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
              <Button type="submit" size="sm" disabled={!text.trim()}>Send</Button>
            </form>
          ) : <p className="text-xs text-muted-foreground">Join the group to comment.</p>}
        </div>
      )}
    </article>
  );
}

const countAll = (l: MockGroupComment[]): number => l.reduce((n, c) => n + 1 + countAll(c.replies), 0);

function CommentNode({ c, depth, canReply, onReply }: {
  c: MockGroupComment; depth: number; canReply: boolean; onReply: (parentId: number, content: string) => void;
}) {
  const [replying, setReplying] = useState(false);
  const [text, setText] = useState("");
  const [liked, setLiked] = useState(false);
  return (
    <div className="flex gap-3">
      <Person p={c.user} size={depth ? "h-7 w-7" : "h-8 w-8"} />
      <div className="min-w-0 flex-1">
        <div className="rounded-lg bg-secondary/50 px-3 py-2">
          <div className="flex flex-wrap items-center gap-x-2 text-sm"><Name p={c.user} /><span className="text-xs text-muted-foreground">{c.user.role}</span></div>
          <p className="mt-0.5 text-sm">{c.content}</p>
        </div>
        <div className="mt-1 flex gap-3 px-1 text-xs text-muted-foreground">
          <span>{formatRelativeTime(c.created_at)}</span>
          <button onClick={() => setLiked((l) => !l)} className={liked ? "font-semibold text-primary" : "hover:text-foreground"}>Like{c.likes + (liked ? 1 : 0) ? ` · ${c.likes + (liked ? 1 : 0)}` : ""}</button>
          {canReply && depth < 3 && <button onClick={() => setReplying((r) => !r)} className="hover:text-foreground">Reply</button>}
        </div>
        {replying && (
          <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { onReply(c.id, text.trim()); setText(""); setReplying(false); } }}>
            <input autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder={`Reply to ${c.user.firstName}…`} aria-label="Write a reply"
              className="h-9 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            <Button type="submit" size="sm" disabled={!text.trim()}>Reply</Button>
          </form>
        )}
        {c.replies.length > 0 && (
          <div className={`mt-3 space-y-3 ${depth < 2 ? "border-l border-border pl-3" : ""}`}>
            {c.replies.map((r) => <CommentNode key={r.id} c={r} depth={depth + 1} canReply={canReply} onReply={onReply} />)}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- members ----------
function MembersList({ members, myRole, meId, onAction }: {
  members: MockGroupMember[]; myRole: string; meId: number;
  onAction: (m: MockGroupMember, a: "remove" | "promote" | "demote") => void;
}) {
  const [q, setQ] = useState("");
  const list = members.filter((m) => `${m.firstName} ${m.lastName} ${m.location}`.toLowerCase().includes(q.toLowerCase()));
  const order = { owner: 0, admin: 1, member: 2 } as const;
  const canManage = (m: MockGroupMember) =>
    m.user_id !== meId && m.role !== "owner" && (myRole === "owner" || (myRole === "admin" && m.role === "member"));
  return (
    <div className="panel rounded-xl">
      <div className="border-b border-border p-4">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search members or cities…" aria-label="Search members"
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
      </div>
      <ul className="divide-y divide-border">
        {[...list].sort((a, b) => order[a.role] - order[b.role]).map((m) => (
          <li key={m.user_id} className="flex items-center gap-3 p-4">
            <Person p={m} size="h-11 w-11" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Name p={m} />
                {m.role === "owner" && <span className="inline-flex items-center gap-1 text-xs text-primary"><Crown className="h-3 w-3" />Owner</span>}
                {m.role === "admin" && <span className="inline-flex items-center gap-1 text-xs text-primary"><Shield className="h-3 w-3" />Admin</span>}
              </div>
              <div className="truncate text-xs text-muted-foreground">
                {m.user_role}{m.location && ` · ${m.location}`} · joined {formatRelativeTime(m.joined_at)}
              </div>
            </div>
            {canManage(m) && (
              <DropdownMenu>
                <DropdownMenuTrigger aria-label={`Manage ${m.firstName}`} className="rounded p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"><MoreHorizontal className="h-4 w-4" /></DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {myRole === "owner" && (m.role === "member"
                    ? <DropdownMenuItem onClick={() => onAction(m, "promote")}><ShieldCheck className="h-4 w-4" />Make admin</DropdownMenuItem>
                    : <DropdownMenuItem onClick={() => onAction(m, "demote")}><Users className="h-4 w-4" />Remove admin role</DropdownMenuItem>)}
                  <DropdownMenuItem onClick={() => onAction(m, "remove")} className="text-destructive"><UserMinus className="h-4 w-4" />Remove from group</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </li>
        ))}
        {list.length === 0 && <li className="p-8 text-center text-sm text-muted-foreground">Nobody by that name here — yet.</li>}
      </ul>
    </div>
  );
}

// ---------- about ----------
function AboutPanel({ group, admins }: { group: MockGroup; admins: MockGroupMember[] }) {
  return (
    <div className="space-y-5">
      <section className="panel rounded-xl p-6">
        <h2 className="font-graffiti text-2xl">The crew</h2>
        <p className="mt-3 leading-relaxed text-muted-foreground">{group.description}</p>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          {[
            [<MapPin key="m" className="h-4 w-4" />, "Based in", group.location],
            [<Calendar key="c" className="h-4 w-4" />, "Founded", new Date(group.created_at).toLocaleDateString(undefined, { month: "long", year: "numeric" })],
            [group.visibility === "private" ? <Lock key="l" className="h-4 w-4" /> : <Users key="u" className="h-4 w-4" />, "Visibility", group.visibility === "private" ? "Private — members see posts" : "Public — anyone can read"],
            [<Crown key="o" className="h-4 w-4" />, "Started by", `${group.owner.firstName} ${group.owner.lastName}`],
          ].map(([icon, k, v], i) => (
            <div key={i} className="flex gap-3">
              <span className="mt-0.5 text-primary">{icon}</span>
              <div><dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{k}</dt><dd className="text-sm">{v}</dd></div>
            </div>
          ))}
        </dl>
      </section>
      <section className="panel rounded-xl p-6">
        <h2 className="font-graffiti text-2xl">House rules</h2>
        <ol className="mt-4 space-y-4">
          {group.rules.map((r, i) => (
            <li key={r.title} className="flex gap-4">
              <span className="font-display text-2xl leading-none text-primary">{String(i + 1).padStart(2, "0")}</span>
              <div><div className="font-semibold">{r.title}</div><p className="text-sm text-muted-foreground">{r.body}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <section className="panel rounded-xl p-6">
        <h2 className="font-display text-3xl">Run by</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {admins.map((m) => (
            <li key={m.user_id} className="flex items-center gap-3">
              <Person p={m} />
              <div className="text-sm"><Name p={m} /><div className="text-xs capitalize text-primary">{m.role}</div></div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
