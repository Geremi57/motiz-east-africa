import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState, useEffect } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/lib/auth";
import {
  Search,
  Image as ImageIcon,
  Video,
  Smile,
  Sticker,
  MapPin,
  Car,
  Wrench,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  MoreHorizontal,
  BadgeCheck,
  TrendingUp,
  Calendar,
  Store,
  Plus,
  Tag,
  SmileIcon,
  Send,
  Users,
} from "lucide-react";
import { API_URL } from "@/lib/api";
import { formatRelativeTime } from "@/utils/formatTime";
import { CATEGORIES, CreatePost, PostCard, SidebarBlock, type Post } from "@/components/community/feed";

export type User = {
  id: number;
  firstName: string;
  lastName: string;
  role: string;
  avatar?: string;
}

export type Image = {
  id: number;
  file_path: string;
  mime_type: string;
}

export type Comment = {
  id: number;
  post_id: number;
  parent_comment_id?: number | null;
  user_id: number;
  content: string;
  created_at: string;
  likes: number;
  user: User;
  replies: Comment[];
  images?: Image[];
}

export type Post = {
  id: number;
  user_id: number;
  content: string;
  created_at: string;
  likes: number;
  comments: number;
  liked: boolean;
  user: User;
  images: Image[];
  group_id?: number | null;
  group_name?: string | null;
}



export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Community — MotiZ" },
      {
        name: "description",
        content:
          "Connect with mechanics, drivers, car enthusiasts and trusted automotive businesses across East Africa.",
      },
      { property: "og:title", content: "MotiZ Community" },
      {
        property: "og:description",
        content:
          "The automotive social network for East Africa — drivers, mechanics, dealerships and spare-part sellers in one feed.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Community,
});

// ---------- Page ----------
function Community() {
  const [category, setCategory] = useState("All");
  const [draft, setDraft] = useState("");

const [posts, setPosts] = useState<Post[]>([]);

const [loading, setLoading] = useState(true);


// console.log(user)
useEffect(() => {
    loadPosts();
}, []);

async function loadPosts() {

    try {

        const res = await fetch(`${API_URL}/posts`, {
            credentials: "include",
        });

        const data = await res.json();
        // console.log(data)

        setPosts(data);

    } catch (err) {

        console.error(err);

    } finally {

        setLoading(false);

    }
}

if (loading) {
    return (
        <div className="min-h-screen">
            <SiteHeader />
            <div className="py-32 text-center">
                Loading...
            </div>
            <SiteFooter />
        </div>
    );
}
// console.log(API_URL)


async function submitPost(images: File[]) {
    if (!draft.trim() && images.length === 0) return false;

    try {
        const formData = new FormData();

        formData.append("content", draft);

        images.forEach((image) => {
            formData.append("images", image);
        });

        const res = await fetch(`${API_URL}/posts`, {
            method: "POST",
            credentials: "include",
            body: formData,
        });

        if (!res.ok) {
            throw new Error("failed to create post");
        }

        setDraft("");
        await loadPosts();

        return true;

    } catch (err) {
        console.error(err);
        return false;
    }
}

// console.log(User.firstName)

  return (
    <div className="min-h-screen">
      <SiteHeader />

      {/* HERO */}
      <section className="border-b border-border bg-card/40">
        <div className="mx-auto max-w-7xl px-4 py-10 md:py-14">
          <div className="text-xs uppercase tracking-[0.25em] text-primary">
            // Community
          </div>
          <h1 className="mt-2 font-display text-4xl md:text-6xl">Community</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Connect with mechanics, drivers, car enthusiasts and trusted
            automotive businesses across East Africa.
          </p>

          <div className="mt-6 max-w-2xl relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search posts, people, vehicles, spare parts..."
              className="h-12 pl-11"
            />
          </div>

          {/* Categories */}
          <div className="mt-6 -mx-4 overflow-x-auto px-4">
            <div className="flex gap-2 min-w-max pb-1">
              {CATEGORIES.map((c) => {
                const active = c === category;
                return (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`rounded-md border px-4 py-1.5 text-sm whitespace-nowrap transition ${
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* MAIN */}
      <div className="mx-auto max-w-7xl px-4 py-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* FEED */}
        <div className="min-w-0 space-y-5">
          <CreatePost
           value={draft}
            onChange={setDraft}
            onSubmit={submitPost}
            />
          {posts?.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>

        {/* SIDEBAR */}
        <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
          <SidebarBlock icon={<Users className="h-4 w-4" />} title="Groups">
            <p className="text-sm text-muted-foreground">Find your crew — city scenes, marques, 4x4 and builds.</p>
            <Link to="/groups" className="mt-3 inline-flex text-sm font-semibold text-primary hover:underline">Explore groups →</Link>
          </SidebarBlock>

          <SidebarBlock icon={<TrendingUp className="h-4 w-4" />} title="Trending discussions">
            <ul className="space-y-3">
              {/* {TRENDING.map((t) => (
                <li key={t.tag} className="text-sm">
                  <div className="font-medium">#{t.tag.replace(/\s+/g, "")}</div>
                  <div className="text-xs text-muted-foreground">
                    {t.posts} posts today
                  </div>
                </li>
              ))} */}
            </ul>
          </SidebarBlock>

          <SidebarBlock icon={<Car className="h-4 w-4" />} title="Popular vehicles">
            <ul className="space-y-3">
              {/* {POPULAR_VEHICLES.map((v) => (
                <li key={v.name} className="flex items-center justify-between text-sm">
                  <span className="font-medium">{v.name}</span>
                  <span className="text-xs text-muted-foreground">{v.meta}</span>
                </li>
              ))} */}
            </ul>
          </SidebarBlock>

          <SidebarBlock icon={<Wrench className="h-4 w-4" />} title="Top mechanics this week">
            <ul className="space-y-3">
              {/* {TOP_MECHANICS.map((m) => (
                <li key={m.name} className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={avatar(m.name)} />
                    <AvatarFallback>{m.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 text-sm">
                    <div className="flex items-center gap-1 font-medium truncate">
                      {m.name}
                      <BadgeCheck className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {m.shop}
                    </div>
                  </div>
                </li>
              ))} */}
            </ul>
          </SidebarBlock>

          <SidebarBlock icon={<Store className="h-4 w-4" />} title="Featured dealerships">
            <ul className="space-y-3">
              {/* {FEATURED_DEALERS.map((d) => (
                <li key={d.name} className="flex items-center justify-between text-sm">
                  <span className="font-medium">{d.name}</span>
                  <span className="text-xs text-muted-foreground">{d.meta}</span>
                </li>
              ))} */}
            </ul>
          </SidebarBlock>

          <SidebarBlock icon={<Calendar className="h-4 w-4" />} title="Upcoming events">
            <ul className="space-y-3">
              {/* {EVENTS.map((e) => (
                <li key={e.name} className="text-sm">
                  <div className="font-medium">{e.name}</div>
                  <div className="text-xs text-muted-foreground">{e.when}</div>
                </li>
              ))} */}
            </ul>
          </SidebarBlock>

          <div className="panel rounded-lg p-4 text-xs text-muted-foreground">
            <div className="mb-1 uppercase tracking-[0.2em] text-primary">
              Sponsored
            </div>
            Shell Helix — fully synthetic oil trusted by thousands of East
            African drivers. Find your nearest stockist.
          </div>
        </aside>
      </div>

      {/* Mobile sticky create button */}
      <button
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow lg:hidden"
        aria-label="Create post"
      >
        <Plus className="h-6 w-6" />
      </button>

      <SiteFooter />
    </div>
  );

}
// console.log(API_URL)


// console.log(User.firstName)


