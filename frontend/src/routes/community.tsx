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
} from "lucide-react";
import { API_URL } from "@/lib/api";
import { formatRelativeTime } from "@/utils/formatTime";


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
type User = {
  id: number;
  firstName: string;
  lastName: string;
  role: string;
  avatar?: string;
}

type Image = {
  id: number;
  file_path: string;
  mime_type: string;
}

type Comment = {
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

type Post = {
  id: number;
  user_id: number;
  content: string;
  created_at: string;
  likes: number;
  comments: number;
  liked: boolean;
  user: User;
  images: Image[];
}



// // ---------- Mock data ----------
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

// Handle used to link a community identity to their profile page.
const userHandle = (u?: { firstName?: string; lastName?: string }) =>
  `${u?.firstName ?? ""}${u?.lastName ?? ""}`.toLowerCase().replace(/[^a-z0-9]/g, "") || "me";


// const avatar = (seed: string) =>
//   `https://i.pravatar.cc/120?u=${encodeURIComponent(seed)}`;
// const img = (id: string, w = 900) =>
//   `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;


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

function CreatePost({
  value,
  onChange,
  onSubmit,
}: {
  value: string;
  onChange: (v: string) => void;
   onSubmit: (images: File[]) => Promise<boolean>;
   
}) {

  const { user } = useAuth();

  const [expanded, setExpanded] = useState(false);

  const [selectedImages, setSelectedImages] = useState<File[]>([]);

    const [user1, setUser1] = useState<any>(null);
  
  // const actions = [
  //   { icon: Video, label: "Video" },
  //   { icon: Smile, label: "GIF" },
  //   { icon: Sticker, label: "Sticker" },
  //   { icon: MapPin, label: "Location" },
  //   { icon: Car, label: "Vehicle" },
  //   { icon: Tag, label: "Part" },
  // ];

  useEffect(() => {
    const getUser = async () => {
      const response = await fetch(`${API_URL}/me`, {
        credentials: "include",
      });
  
      // if (!response.ok) {
      //   navigate({
      //     to: "/auth",
      //     search: { mode: "signin" },
      //   });
  
      //   return;
      // }
  
      const data = await response.json();
  
      setUser1(data);
      // setLoading(false);
    };
  
    getUser();
  }, []);

  // console.log(user1)

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
  const files = Array.from(event.target.files ?? []);

  if (files.length === 0) return;

  setSelectedImages((current) => [...current, ...files]);

  setExpanded(true);

  // Allow selecting the same file again later
  event.target.value = "";
};

const removeImage = (index: number) => {
  setSelectedImages((current) =>
    current.filter((_, imageIndex) => imageIndex !== index)
  );
};

  return (
    <div className="panel rounded-xl p-4 md:p-5">
      <div className="flex gap-3">
        <Avatar className="h-11 w-11 shrink-0">
        <AvatarImage src={user?.avatar} />

          <AvatarFallback>{user1?.firstname?.[0].toUpperCase()}</AvatarFallback>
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

      {selectedImages.length > 0 && (
  <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
    {selectedImages.map((file, index) => (
      <div
        key={`${file.name}-${index}`}
        className="relative overflow-hidden rounded-lg border border-border"
      >
        <img
          src={URL.createObjectURL(file)}
          alt={file.name}
          className="h-40 w-full object-cover"
        />

        <button
          type="button"
          onClick={() => removeImage(index)}
          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
          aria-label={`Remove ${file.name}`}
        >
          ×
        </button>
      </div>
    ))}
  </div>
)}

      <Separator className="my-4" />

     <div className="flex flex-wrap items-center gap-2">
  
<input
  id="post-image-upload"
  type="file"
  accept="image/*"
  multiple
  className="hidden"
  onChange={(e) => {
    const files = Array.from(e.target.files ?? []);

    setSelectedImages((current) => [
      ...current,
      ...files,
    ]);

    e.target.value = "";
  }}
/>

  

 <button
  type="button"
  onClick={() => {
    document
      .getElementById("post-image-upload")
      ?.click();
  }}
  className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground transition"
>
  <ImageIcon className="h-4 w-4 text-primary" />
  Photo
</button>

<button
  type="button"
  onClick={() => {
    document
      .getElementById("post-image-upload")
      ?.click();
  }}
  className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground transition"
>
  <SmileIcon className="h-4 w-4 text-primary" />
  Gif
</button>

  {/* {actions.map((a) => (
    <button
      key={a.label}
      type="button"
      className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground transition"
    >
      <a.icon className="h-4 w-4 text-primary" />
      {a.label}
    </button>
  ))} */}
   <div className="ml-auto">

        <Button
    size="lg"
    className="px-6"
    onClick={async () => {
        const success = await onSubmit(selectedImages);

        if (success) {
            setSelectedImages([]);
            setExpanded(false);
        }
    }}
>
    Post
</Button>
        
        </div>
      </div>
    </div>
  );
}

function countComments(comments: Comment[]): number {
  return comments.reduce((total, comment) => {
    return total + 1 + countComments(comment.replies ?? []);
  }, 0);
}

// ---------- Post Card ----------
function PostCard({ post }: { post: Post }) {
  const [saved, setSaved] = useState(false);
  const [liked, setLiked] = useState(post.liked);
const [likeCount, setLikeCount] = useState(post.likes);
  const { user } = useAuth();
  
  const [comments, setComments] = useState<Comment[]>([]);
  const [showComments, setShowComments] = useState(false);
  
  const commentCount = countComments(comments)
async function loadComments() {
  try {
    const res = await fetch(`${API_URL}/comments?post_id=${post.id}`, {
      credentials: "include",
    });

    const data = await res.json();
    setComments(data);
  } catch (err) {
    console.error(err);
  }
}

useEffect(() => {
  if (!showComments) return;

  loadComments();
}, [showComments]);

async function toggleLike() {
  const nextLiked = !liked;

  try {
    const res = await fetch(
      `${API_URL}/posts/${post.id}/like`,
      {
        method: nextLiked ? "POST" : "DELETE",
        credentials: "include",
      }
    );

    if (!res.ok) {
      throw new Error("Failed to update like");
    }

    setLiked(nextLiked);
    setLikeCount((count) => nextLiked ? count + 1 : count - 1);
  } catch (err) {
    console.error(err);
  }
}

loadComments()

// console.log(comments)
  return (
    <article className="panel rounded-xl overflow-hidden">
      {/* header */}
      <header className="flex items-start gap-3 p-4 md:p-5">
        <Link
          to="/profile/$username"
          params={{ username: userHandle(post?.user) }}
          className="shrink-0"
          aria-label={`View ${post?.user?.firstName ?? "user"}'s profile`}
        >
          <Avatar className="h-11 w-11 shrink-0 transition-opacity hover:opacity-80">
            <AvatarImage src={post?.user?.avatar} />
            <AvatarFallback>
            {post?.user?.firstName?.[0]}
            {post?.user?.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Link
              to="/profile/$username"
              params={{ username: userHandle(post?.user) }}
              className="font-semibold truncate hover:underline"
            >
            {post.user?.firstName} {post.user?.lastName}
            </Link>

            {/* {post.verified && (
              <BadgeCheck className="h-4 w-4 text-primary shrink-0" />
            )}
            {post.sponsored && (
              <Badge
                variant="outline"
                className="ml-1 border-primary/40 text-[10px] uppercase tracking-wider text-primary"
              >
                Sponsored
              </Badge>
            )} */}
          </div>
          <div className="text-xs text-muted-foreground">
            {post.user?.role} · {formatRelativeTime(post.created_at)}
            {/* {post.location ? ` · ${post.location}` : ""} */}
          </div>
        </div>
        <button className="text-muted-foreground hover:text-foreground">
          <MoreHorizontal className="h-5 w-5" />
        </button>
      </header>

      {/* body */}
      <div className="px-4 md:px-5 pb-3 text-[15px] leading-relaxed">
        {post.content}
      </div>

      {/* {(post.vehicleTag || post.partTag) && (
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
      )} */}

     

      {post.images?.length > 0 && (
    <PostGallery
        images={post.images.map((i) => `${API_URL}/uploads/${i.file_path}`)}
    />
    )}

      {/* stats */}
      <div className="flex items-center justify-between px-4 md:px-5 pt-3 text-xs text-muted-foreground">
       
<span>{likeCount} likes</span>
        <span>
          {commentCount} comments
        </span>
      </div>

      <Separator className="mt-3" />

      {/* actions */}
      <div className="grid grid-cols-4 px-2 py-1">
       <ActionBtn
  active={liked}
  onClick={toggleLike}
  icon={
    <Heart
      className={`h-4 w-4 ${
        liked ? "fill-primary text-primary" : ""
      }`}
    />
  }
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
    {comments?.map((comment) => (
      <CommentThread
        key={comment.id}
        comment={comment}
        depth={0}
      />
    ))}

    <CommentComposer postId={post.id} />
  </div>
)}
      {/* )} */}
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
  const [liked, setLiked] = useState();

  const { user } = useAuth();

  const [user1, setUser1] = useState<any>(null);
  

  useEffect(() => {
    const getUser = async () => {
      const response = await fetch(`${API_URL}/me`, {
        credentials: "include",
      });
  
      // if (!response.ok) {
      //   navigate({
      //     to: "/auth",
      //     search: { mode: "signin" },
      //   });
  
      //   return;
      // }
  
      const data = await response.json();
  
      setUser1(data);
      // setLoading(false);
    };
  
    getUser();
  }, []);

  console.log(user1)




  return (
    <div className={depth > 0 ? "relative pl-6 border-l border-border/70" : ""}>
      <div className="flex gap-3">
        <Link
          to="/profile/$username"
          params={{ username: userHandle(comment.user) }}
          className="shrink-0"
          aria-label={`View ${comment.user.firstName ?? "user"}'s profile`}
        >
          <Avatar className="h-8 w-8 shrink-0 transition-opacity hover:opacity-80">
            <AvatarImage src={user?.avatar} />
            <AvatarFallback>{comment.user.firstName?.[0]}</AvatarFallback>
          </Avatar>
        </Link>

 <div className="min-w-0 flex-1">
          <div className="rounded-2xl bg-secondary/60 px-3.5 py-2">
            <div className="flex items-center gap-1 text-sm">
              <Link
                to="/profile/$username"
                params={{ username: userHandle(comment.user) }}
                className="font-semibold hover:underline"
              >
                {comment.user.firstName}
              </Link>

              {comment?.user.role && (
                <span className="text-[11px] text-muted-foreground">
                  · {comment.user.role}
                </span>
              )}
            </div>
            <div className="text-sm mt-0.5">{comment.content}</div>
            {comment?.image && (
              <img
                src={comment?.image}
                alt=""
                className="mt-2 max-h-60 rounded-md object-cover"
              />
            )}
          </div>



          <div className="mt-1 flex items-center gap-4 pl-1 text-xs text-muted-foreground">
            {/* <span>{comment.time}</span> */}
            <span>
              {/* {new Date(comment.created_at).toLocaleString()} */}
                         {formatRelativeTime(comment.created_at)}
 
            </span>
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
              <CommentComposer 
                postId={comment.post_id} 
                parentCommentId={comment.id} 
                placeholder={`Reply to ${comment.user.firstName}...`} compact />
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
  postId,
  parentCommentId,
  placeholder = "Write a comment...",
  compact = false,
}: {
  postId: number;
  parentCommentId?: number;
  placeholder?: string;
  compact?: boolean;
}) {
  const { user } = useAuth();
  const [text, setText] = useState("");

  async function submitComment() {

    if (!text.trim()) return;

    try {

        await fetch(`${API_URL}/comments`, {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                post_id: postId,
                parent_comment_id: parentCommentId,
                content: text,
            }),
        });

        setText("");

    } catch (err) {
        console.error(err);
    }
}

const [user1, setUser1] = useState<any>(null);
  



  useEffect(() => {
    const getUser = async () => {
      const response = await fetch(`${API_URL}/me`, {
        credentials: "include",
      });
  
      // if (!response.ok) {
      //   navigate({
      //     to: "/auth",
      //     search: { mode: "signin" },
      //   });
  
      //   return;
      // }
  
      const data = await response.json();
  
      setUser1(data);
      // setLoading(false);
    };
  
    getUser();
  }, []);

  console.log(user1)


  return (
    <div className="flex items-center gap-2">
      <Avatar className={compact ? "h-7 w-7" : "h-8 w-8"}>
        {/* <AvatarImage src={avatar("me")} /> */}
        {/* <AvatarImage src={user?.avatar} /> */}
          <AvatarFallback>{user1?.firstname?.[0]}</AvatarFallback>
        {/* <AvatarFallback>Me</AvatarFallback> */}
      </Avatar>
      <div className="relative flex-1">
        <Input
          placeholder={placeholder}
          className="h-10 rounded-full bg-secondary/60 border-0 pr-10"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button
          className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground"
          aria-label="Send"
          onClick={submitComment}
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
