import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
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
  Send,
} from "lucide-react";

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

// ---------- Types ----------
type Role =
  | "Verified Mechanic"
  | "Driver"
  | "Dealership"
  | "Auto Parts Seller"
  | "Vehicle Owner";

interface Comment {
  id: string;
  author: string;
  avatar: string;
  role?: Role;
  verified?: boolean;
  time: string;
  text: string;
  image?: string;
  likes: number;
  replies?: Comment[];
}

interface Post {
  id: string;
  author: string;
  avatar: string;
  role: Role;
  verified?: boolean;
  time: string;
  text: string;
  images?: string[];
  video?: string;
  vehicleTag?: string;
  partTag?: string;
  location?: string;
  likes: number;
  comments: Comment[];
  shares: number;
  sponsored?: boolean;
  sponsor?: string;
}

// ---------- Mock data ----------
const CATEGORIES = [
  "All",
  "Repairs",
  "Maintenance",
  "Questions",
  "Spare Parts",
  "Projects",
  "Showroom",
  "Tips",
  "Deals",
  "Events",
];

const avatar = (seed: string) =>
  `https://i.pravatar.cc/120?u=${encodeURIComponent(seed)}`;
const img = (id: string, w = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;

const POSTS: Post[] = [
  {
    id: "p1",
    author: "James Mwangi",
    avatar: avatar("james"),
    role: "Verified Mechanic",
    verified: true,
    time: "2h",
    text:
      "Quick tip for Toyota Premio owners in Nairobi — if your idle drops randomly at traffic lights, 8/10 times it's a dirty throttle body. 20 minutes of work, no parts needed. Bring it by the shop, I'll show you.",
    images: [img("1486262715619-67b85e0b08d3"), img("1503376780353-7e6692767b70")],
    vehicleTag: "Toyota Premio 2010",
    location: "Industrial Area, Nairobi",
    likes: 214,
    shares: 12,
    comments: [
      {
        id: "c1",
        author: "Peter Otieno",
        avatar: avatar("peter"),
        role: "Driver",
        time: "1h",
        text: "Been fighting this for weeks. Coming through Saturday 🙌",
        likes: 8,
        replies: [
          {
            id: "c1r1",
            author: "James Mwangi",
            avatar: avatar("james"),
            role: "Verified Mechanic",
            verified: true,
            time: "45m",
            text: "Text me before you come, I'll block the bay.",
            likes: 3,
          },
        ],
      },
      {
        id: "c2",
        author: "Amina Yusuf",
        avatar: avatar("amina"),
        role: "Vehicle Owner",
        time: "30m",
        text: "Does the same apply to a 2012 Axio?",
        likes: 2,
      },
    ],
  },
  {
    id: "sp1",
    sponsored: true,
    sponsor: "Toyota Kenya",
    author: "Toyota Kenya",
    avatar: avatar("toyotakenya"),
    role: "Dealership",
    verified: true,
    time: "Sponsored",
    text:
      "Introducing the all-new Hilux GR-Sport. Built for the roads you actually drive. Book a test drive at any Toyota Kenya showroom this weekend.",
    images: [img("1533473359331-0135ef1b58bf", 1200)],
    likes: 1820,
    shares: 96,
    comments: [],
  },
  {
    id: "p2",
    author: "Wanjiru Kariuki",
    avatar: avatar("wanjiru"),
    role: "Driver",
    time: "5h",
    text:
      "Serious question — anyone know a trusted place in Mombasa for genuine Subaru CVT fluid? Been quoted three different prices and I don't trust two of them.",
    vehicleTag: "Subaru Forester 2015",
    location: "Nyali, Mombasa",
    likes: 42,
    shares: 3,
    comments: [
      {
        id: "c3",
        author: "AutoXpress",
        avatar: avatar("autoxpress"),
        role: "Auto Parts Seller",
        verified: true,
        time: "3h",
        text:
          "Hi Wanjiru — we stock genuine Subaru CVTF at our Nyali branch. DM us for today's price.",
        likes: 11,
      },
    ],
  },
  {
    id: "p3",
    author: "Kevin Muthee",
    avatar: avatar("kevin"),
    role: "Vehicle Owner",
    time: "Yesterday",
    text:
      "Finally finished the Land Cruiser rebuild after 8 months. Fresh 1HZ, new suspension, roof tent bolted on. Kilifi road trip loading 🚙🔥",
    images: [
      img("1533473359331-0135ef1b58bf"),
      img("1502877338535-766e1452684a"),
      img("1523983388277-336a66bf9bcd"),
    ],
    vehicleTag: "Toyota Land Cruiser 78",
    likes: 981,
    shares: 74,
    comments: [
      {
        id: "c4",
        author: "Brian Odhiambo",
        avatar: avatar("brian"),
        role: "Verified Mechanic",
        verified: true,
        time: "20h",
        text: "That stance is clean. What lift are you running?",
        likes: 15,
        replies: [
          {
            id: "c4r1",
            author: "Kevin Muthee",
            avatar: avatar("kevin"),
            role: "Vehicle Owner",
            time: "18h",
            text: "2 inch OME with heavy load rears. Rides like a dream loaded.",
            likes: 6,
          },
        ],
      },
    ],
  },
  {
    id: "sp2",
    sponsored: true,
    sponsor: "AutoXpress",
    author: "AutoXpress",
    avatar: avatar("autoxpress"),
    role: "Dealership",
    verified: true,
    time: "Sponsored",
    text:
      "Rainy season deal — buy any set of 4 tyres this week and get free wheel alignment + balancing. 20+ branches across East Africa.",
    partTag: "All-season tyres",
    likes: 512,
    shares: 44,
    comments: [],
  },
];

const TRENDING = [
  { tag: "P0420 on Kenyan fuel", posts: 128 },
  { tag: "Best CVT fluid brands", posts: 96 },
  { tag: "Land Cruiser 78 builds", posts: 74 },
  { tag: "Mombasa mechanic meetup", posts: 51 },
];

const POPULAR_VEHICLES = [
  { name: "Toyota Probox", meta: "12.4k drivers" },
  { name: "Subaru Forester", meta: "8.9k drivers" },
  { name: "Nissan X-Trail", meta: "7.1k drivers" },
  { name: "Mazda Demio", meta: "6.2k drivers" },
];

const TOP_MECHANICS = [
  { name: "James Mwangi", shop: "Industrial Area · Nairobi" },
  { name: "Brian Odhiambo", shop: "Nyali · Mombasa" },
  { name: "Faith Njeri", shop: "Westlands · Nairobi" },
];

const FEATURED_DEALERS = [
  { name: "Toyota Kenya", meta: "Official dealer" },
  { name: "CFAO Motors", meta: "Multi-brand" },
];

const EVENTS = [
  { name: "East Africa Auto Expo", when: "Sat, Aug 8" },
  { name: "Nairobi Cars & Coffee", when: "Sun, Aug 16" },
];

// ---------- Page ----------
function Community() {
  const [category, setCategory] = useState("All");
  const [draft, setDraft] = useState("");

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
          <CreatePost value={draft} onChange={setDraft} />
          {POSTS.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>

        {/* SIDEBAR */}
        <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
          <SidebarBlock icon={<TrendingUp className="h-4 w-4" />} title="Trending discussions">
            <ul className="space-y-3">
              {TRENDING.map((t) => (
                <li key={t.tag} className="text-sm">
                  <div className="font-medium">#{t.tag.replace(/\s+/g, "")}</div>
                  <div className="text-xs text-muted-foreground">
                    {t.posts} posts today
                  </div>
                </li>
              ))}
            </ul>
          </SidebarBlock>

          <SidebarBlock icon={<Car className="h-4 w-4" />} title="Popular vehicles">
            <ul className="space-y-3">
              {POPULAR_VEHICLES.map((v) => (
                <li key={v.name} className="flex items-center justify-between text-sm">
                  <span className="font-medium">{v.name}</span>
                  <span className="text-xs text-muted-foreground">{v.meta}</span>
                </li>
              ))}
            </ul>
          </SidebarBlock>

          <SidebarBlock icon={<Wrench className="h-4 w-4" />} title="Top mechanics this week">
            <ul className="space-y-3">
              {TOP_MECHANICS.map((m) => (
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
              ))}
            </ul>
          </SidebarBlock>

          <SidebarBlock icon={<Store className="h-4 w-4" />} title="Featured dealerships">
            <ul className="space-y-3">
              {FEATURED_DEALERS.map((d) => (
                <li key={d.name} className="flex items-center justify-between text-sm">
                  <span className="font-medium">{d.name}</span>
                  <span className="text-xs text-muted-foreground">{d.meta}</span>
                </li>
              ))}
            </ul>
          </SidebarBlock>

          <SidebarBlock icon={<Calendar className="h-4 w-4" />} title="Upcoming events">
            <ul className="space-y-3">
              {EVENTS.map((e) => (
                <li key={e.name} className="text-sm">
                  <div className="font-medium">{e.name}</div>
                  <div className="text-xs text-muted-foreground">{e.when}</div>
                </li>
              ))}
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

// ---------- Create Post ----------
function CreatePost({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const actions = [
    { icon: ImageIcon, label: "Photo" },
    { icon: Video, label: "Video" },
    { icon: Smile, label: "GIF" },
    { icon: Sticker, label: "Sticker" },
    { icon: MapPin, label: "Location" },
    { icon: Car, label: "Vehicle" },
    { icon: Tag, label: "Part" },
  ];

  return (
    <div className="panel rounded-xl p-4 md:p-5">
      <div className="flex gap-3">
        <Avatar className="h-11 w-11 shrink-0">
          <AvatarImage src={avatar("me")} />
          <AvatarFallback>Me</AvatarFallback>
        </Avatar>
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setExpanded(true)}
          placeholder="What's on your mind?"
          className={`resize-none border-0 bg-secondary/40 focus-visible:ring-1 focus-visible:ring-primary/40 ${
            expanded ? "min-h-[110px]" : "min-h-[44px]"
          }`}
        />
      </div>

      <Separator className="my-4" />

      <div className="flex flex-wrap items-center gap-2">
        {actions.map((a) => (
          <button
            key={a.label}
            className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground transition"
          >
            <a.icon className="h-4 w-4 text-primary" />
            {a.label}
          </button>
        ))}
        <div className="ml-auto">
          <Button size="lg" className="px-6">
            Post
          </Button>
        </div>
      </div>
    </div>
  );
}

// ---------- Post Card ----------
function PostCard({ post }: { post: Post }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showComments, setShowComments] = useState(post.comments.length > 0);

  return (
    <article className="panel rounded-xl overflow-hidden">
      {/* header */}
      <header className="flex items-start gap-3 p-4 md:p-5">
        <Avatar className="h-11 w-11 shrink-0">
          <AvatarImage src={post.avatar} />
          <AvatarFallback>{post.author[0]}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-semibold truncate">{post.author}</span>
            {post.verified && (
              <BadgeCheck className="h-4 w-4 text-primary shrink-0" />
            )}
            {post.sponsored && (
              <Badge
                variant="outline"
                className="ml-1 border-primary/40 text-[10px] uppercase tracking-wider text-primary"
              >
                Sponsored
              </Badge>
            )}
          </div>
          <div className="text-xs text-muted-foreground">
            {post.role} · {post.time}
            {post.location ? ` · ${post.location}` : ""}
          </div>
        </div>
        <button className="text-muted-foreground hover:text-foreground">
          <MoreHorizontal className="h-5 w-5" />
        </button>
      </header>

      {/* body */}
      <div className="px-4 md:px-5 pb-3 text-[15px] leading-relaxed">
        {post.text}
      </div>

      {(post.vehicleTag || post.partTag) && (
        <div className="px-4 md:px-5 pb-3 flex flex-wrap gap-2">
          {post.vehicleTag && (
            <Badge variant="outline" className="gap-1">
              <Car className="h-3 w-3" /> {post.vehicleTag}
            </Badge>
          )}
          {post.partTag && (
            <Badge variant="outline" className="gap-1">
              <Tag className="h-3 w-3" /> {post.partTag}
            </Badge>
          )}
        </div>
      )}

      {post.images && post.images.length > 0 && (
        <PostGallery images={post.images} />
      )}

      {/* stats */}
      <div className="flex items-center justify-between px-4 md:px-5 pt-3 text-xs text-muted-foreground">
        <span>{post.likes + (liked ? 1 : 0)} likes</span>
        <span>
          {post.comments.length} comments · {post.shares} shares
        </span>
      </div>

      <Separator className="mt-3" />

      {/* actions */}
      <div className="grid grid-cols-4 px-2 py-1">
        <ActionBtn
          active={liked}
          onClick={() => setLiked((v) => !v)}
          icon={<Heart className={`h-4 w-4 ${liked ? "fill-primary text-primary" : ""}`} />}
          label="Like"
        />
        <ActionBtn
          onClick={() => setShowComments((v) => !v)}
          icon={<MessageCircle className="h-4 w-4" />}
          label="Comment"
        />
        <ActionBtn icon={<Share2 className="h-4 w-4" />} label="Share" />
        <ActionBtn
          active={saved}
          onClick={() => setSaved((v) => !v)}
          icon={<Bookmark className={`h-4 w-4 ${saved ? "fill-primary text-primary" : ""}`} />}
          label="Save"
        />
      </div>

      {showComments && (
        <div className="border-t border-border bg-background/40 p-4 md:p-5 space-y-4">
          {post.comments.map((c) => (
            <CommentThread key={c.id} comment={c} depth={0} />
          ))}
          <CommentComposer />
        </div>
      )}
    </article>
  );
}

function ActionBtn({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center gap-2 rounded-md py-2 text-sm transition hover:bg-secondary ${
        active ? "text-primary" : "text-muted-foreground"
      }`}
    >
      {icon} <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function PostGallery({ images }: { images: string[] }) {
  if (images.length === 1) {
    return (
      <img
        src={images[0]}
        alt=""
        className="w-full max-h-[520px] object-cover"
      />
    );
  }
  if (images.length === 2) {
    return (
      <div className="grid grid-cols-2 gap-1">
        {images.map((src, i) => (
          <img key={i} src={src} alt="" className="h-64 w-full object-cover" />
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-1">
      <img src={images[0]} alt="" className="row-span-2 h-full max-h-[420px] w-full object-cover" />
      <div className="grid grid-rows-2 gap-1">
        {images.slice(1, 3).map((src, i) => (
          <img key={i} src={src} alt="" className="h-full max-h-[210px] w-full object-cover" />
        ))}
      </div>
    </div>
  );
}

// ---------- Comments ----------
function CommentThread({ comment, depth }: { comment: Comment; depth: number }) {
  const [replying, setReplying] = useState(false);
  const [liked, setLiked] = useState(false);

  return (
    <div className={depth > 0 ? "relative pl-6 border-l border-border/70" : ""}>
      <div className="flex gap-3">
        <Avatar className="h-8 w-8 shrink-0">
          <AvatarImage src={comment.avatar} />
          <AvatarFallback>{comment.author[0]}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="rounded-2xl bg-secondary/60 px-3.5 py-2">
            <div className="flex items-center gap-1 text-sm">
              <span className="font-semibold">{comment.author}</span>
              {comment.verified && (
                <BadgeCheck className="h-3.5 w-3.5 text-primary" />
              )}
              {comment.role && (
                <span className="text-[11px] text-muted-foreground">
                  · {comment.role}
                </span>
              )}
            </div>
            <div className="text-sm mt-0.5">{comment.text}</div>
            {comment.image && (
              <img
                src={comment.image}
                alt=""
                className="mt-2 max-h-60 rounded-md object-cover"
              />
            )}
          </div>
          <div className="mt-1 flex items-center gap-4 pl-1 text-xs text-muted-foreground">
            <span>{comment.time}</span>
            <button
              onClick={() => setLiked((v) => !v)}
              className={`font-medium hover:text-foreground ${
                liked ? "text-primary" : ""
              }`}
            >
              Like{comment.likes + (liked ? 1 : 0) > 0 ? ` · ${comment.likes + (liked ? 1 : 0)}` : ""}
            </button>
            <button
              onClick={() => setReplying((v) => !v)}
              className="font-medium hover:text-foreground"
            >
              Reply
            </button>
          </div>

          {replying && (
            <div className="mt-2">
              <CommentComposer placeholder={`Reply to ${comment.author}...`} compact />
            </div>
          )}

          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-3 space-y-3">
              {comment.replies.map((r) => (
                <CommentThread key={r.id} comment={r} depth={depth + 1} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CommentComposer({
  placeholder = "Write a comment...",
  compact = false,
}: {
  placeholder?: string;
  compact?: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <Avatar className={compact ? "h-7 w-7" : "h-8 w-8"}>
        <AvatarImage src={avatar("me")} />
        <AvatarFallback>Me</AvatarFallback>
      </Avatar>
      <div className="relative flex-1">
        <Input
          placeholder={placeholder}
          className="h-10 rounded-full bg-secondary/60 border-0 pr-10"
        />
        <button
          className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground"
          aria-label="Send"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

// ---------- Sidebar block ----------
function SidebarBlock({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="panel rounded-xl p-4">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <span className="text-primary">{icon}</span>
        {title}
      </div>
      {children}
    </div>
  );
}
