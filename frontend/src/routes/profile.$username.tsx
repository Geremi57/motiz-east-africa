import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserAvatar } from "@/components/community/user-avatar";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  BadgeCheck,
  MapPin,
  CalendarDays,
  Globe,
  Wrench,
  Star,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  MoreHorizontal,
  UserPlus,
  UserCheck,
  Send,
  Flag,
  Users,
  Settings,
  Pencil,
  ShieldCheck,
  Play,
  Eye,
  Clock,
  Phone,
  Mail,
  Building2,
  Languages,
  Award,
  Briefcase,
  Car,
  TrendingUp,
  Sparkles,
  Megaphone,
  MousePointerClick,
} from "lucide-react";

import {
  ACTIVITY,
  MUTUALS,
  SUGGESTED,
  getProfile,
  type Profile,
  type ProfileComment,
  type ProfilePost,
} from "@/lib/profile-data";
import { API_URL } from "../lib/api";

export const Route = createFileRoute("/profile/$username")({
  head: ({ params }) => {
    const title = `Profile (@${params.username}) — MotiZ`;
    const description = `View @${params.username}'s profile on MotiZ.`;

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProfilePage,
});

const nf = (n: number) =>
  n >= 1000000
    ? `${(n / 1000000).toFixed(1)}M`
    : n >= 1000
      ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K`
      : `${n}`;

function ProfilePage() {
  const { username } = Route.useParams();

 

const mockProfile = getProfile(username);
  const [profile, setProfile] = useState<Profile>(mockProfile);
  // Update document metadata from the loaded profile.
  useEffect(() => {
    const title = `${profile.displayName} (@${profile.username}) — MotiZ`;
    const description = profile.bio.slice(0, 155);

    document.title = title;

    const updateMeta = (
      selector: string,
      attribute: "name" | "property",
      key: string,
      content: string,
    ) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector);

      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }

      element.content = content;
    };

    updateMeta('meta[name="description"]', "name", "description", description);
    updateMeta('meta[property="og:title"]', "property", "og:title", title);
    updateMeta(
      'meta[property="og:description"]',
      "property",
      "og:description",
      description,
    );
    updateMeta('meta[property="og:type"]', "property", "og:type", "profile");
    updateMeta('meta[property="og:image"]', "property", "og:image", profile.cover);
    updateMeta(
      'meta[name="twitter:card"]',
      "name",
      "twitter:card",
      "summary_large_image",
    );
    updateMeta(
      'meta[name="twitter:image"]',
      "name",
      "twitter:image",
      profile.cover,
    );
  }, [profile]);

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Demo affordance: flip to render the owner view of the same layout.
  const [isOwner, setIsOwner] = useState(false);
  const [following, setFollowing] = useState(false);

  const isMechanicOrBusiness =
    profile.accountType === "mechanic" ||
    profile.accountType === "business" ||
    profile.accountType === "dealer";
  const isCommercial =
    profile.accountType === "business" || profile.accountType === "sponsor";

  const tabs = [ 
    { id: "posts", label: "Posts" },
    { id: "videos", label: "Videos" },
    ...(isMechanicOrBusiness ? [{ id: "reviews", label: "Reviews" }] : []),
    { id: "about", label: "About" },
    ...(isCommercial ? [{ id: "ads", label: "Ads" }] : []), 
  ];
  const [tab, setTab] = useState("posts");

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      setLoading(true);
      setNotFound(false);
      setIsOwner(false);

      try {
        const response = await fetch(
          `${API_URL}/users/${encodeURIComponent(username)}/profile`,
          { credentials: "include" },
        );

        if (response.status === 404) {
          if (!cancelled) setNotFound(true);
          return;
        }

        if (!response.ok) {
          throw new Error(`Profile request failed: ${response.status}`);
        }

        const user = await response.json();


        const postsResponse = await fetch(
  `${API_URL}/users/${user.id}/posts`,
  { credentials: "include" },
);

if (!postsResponse.ok) {
  throw new Error(`Posts request failed: ${postsResponse.status}`);
}

const rawPosts = await postsResponse.json();


const profilePosts: ProfilePost[] = (
  Array.isArray(rawPosts) ? rawPosts : []
).map((post: any) => ({
  id: String(post.id),
  time: new Date(post.created_at).toLocaleString(),
  text: post.content ?? "",
  images: (post.images ?? []).map((image: { file_path: string }) => {
    const path = image.file_path ?? "";

    if (/^https?:\/\//i.test(path)) return path;
    if (path.startsWith("/")) return `${API_URL}${path}`;

    return `${API_URL}/${path.replace(/^backend\//, "")}`;
  }),
  likes: Number(post.likes ?? 0),
  shares: 0,
  comments: [],
}));


console.log("MAPPED PROFILE POSTS:", profilePosts);

// Load published tutorials and keep only those owned by this profile.
const profileVideos: Profile["videos"] = [];
const profileReviews: Profile["reviews"] = [];

try {
  const tutorialsResponse = await fetch(`${API_URL}/tutorials`, {
    credentials: "include",
  });

  if (tutorialsResponse.ok) {
    const rawTutorials = await tutorialsResponse.json();

    const ownedTutorials = (
      Array.isArray(rawTutorials) ? rawTutorials : []
    ).filter(
      (tutorial: any) =>
        String(tutorial.mechanic_id) === String(user.id),
    );

    const mappedContent = await Promise.all(
      ownedTutorials.map(async (tutorial: any) => {
        const videoPath = String(tutorial.video_url ?? "");
        const videoUrl = /^https?:\/\//i.test(videoPath)
          ? videoPath
          : `${API_URL}${videoPath.startsWith("/") ? "" : "/"}${videoPath}`;

        const title = String(tutorial.title ?? "Untitled tutorial");
        let rating = 0;
        let reviewCount = 0;
        let videoReviews: Profile["reviews"] = [];

        try {
          const [ratingResponse, reviewsResponse] = await Promise.all([
            fetch(`${API_URL}/tutorials/${tutorial.id}/rating`, {
              credentials: "include",
            }),
            fetch(`${API_URL}/tutorials/${tutorial.id}/reviews`, {
              credentials: "include",
            }),
          ]);

          if (ratingResponse.ok) {
            const ratingData = await ratingResponse.json();
            rating = Number(ratingData.rating ?? 0);
            reviewCount = Number(ratingData.reviews ?? 0);
          } else {
            console.error(
              `Failed to load rating for tutorial ${tutorial.id}:`,
              ratingResponse.status,
            );
          }

          if (reviewsResponse.ok) {
            const rawReviews = await reviewsResponse.json();
            videoReviews = (
              Array.isArray(rawReviews) ? rawReviews : []
            ).map((review: any) => ({
              id: String(review.id),
              author: String(review.firstname ?? "MotiZ member"),
              avatar: "",
              rating: Number(review.rating ?? 0),
              body: String(review.comment ?? ""),
              date: review.created_at
                ? new Date(review.created_at).toLocaleDateString()
                : "",
              tutorialTitle: title,
            }));
          } else {
            console.error(
              `Failed to load reviews for tutorial ${tutorial.id}:`,
              reviewsResponse.status,
            );
          }
        } catch (error) {
          console.error(`Failed to load ratings/reviews for tutorial ${tutorial.id}:`, error);
        }

        return {
          video: {
            id: String(tutorial.id),
            title,
            thumbnail: videoUrl,
            duration: "Video",
            views: Number(tutorial.views ?? 0),
            rating,
            reviewCount,
            likes: 0,
            comments: 0,
            kind: "Tutorial" as const,
            isSponsored:
              tutorial.is_sponsored === true ||
              tutorial.is_sponsored === 1 ||
              tutorial.is_sponsored === "1" ||
              tutorial.is_sponsored === "true",
            contentType: String(tutorial.content_type ?? "tutorial"),
          },
          reviews: videoReviews,
        };
      }),
    );

    profileReviews.push(
      ...mappedContent.flatMap((item) => item.reviews),
    );
    profileReviews.sort((a, b) => {
      const dateA = a.date ? new Date(a.date).getTime() : 0;
      const dateB = b.date ? new Date(b.date).getTime() : 0;
      return dateB - dateA;
    });

    profileVideos.push(...mappedContent.map((item) => item.video));
  } else {
    console.error("Failed to load published tutorials:", tutorialsResponse.status);
  }
} catch (error) {
  // Keep the rest of the public profile available if tutorials cannot load.
  console.error("Failed to load profile tutorials:", error);
}



        let owner = false;

        try {
          const meResponse = await fetch(`${API_URL}/me`, {
            credentials: "include",
          });

          if (meResponse.ok) {
            const me = await meResponse.json();
            owner = String(me.id) === String(user.id);
          }
        } catch {
          // Public profiles should work for logged-out visitors too.
        }

        if (cancelled) return;

        const displayName =
          user.displayName ||
          `${user.firstname ?? ""} ${user.lastname ?? ""}`.trim();

        const role = String(user.role ?? "customer").toLowerCase();
        const validRoles = [
          "driver",
          "mechanic",
          "business",
          "sponsor",
          "creator",
          "dealer",
        ];

        const accountType = (
          validRoles.includes(role) ? role : "driver"
        ) as Profile["accountType"];

        setProfile({
          ...mockProfile,
          username: user.username || username,
          displayName,
          accountType,
          roleLabel: user.role ?? "Member",
          verified: false,
          avatar: user.avatar ?? "",
          bio: user.aboutme ?? "",
          location: user.location ?? "",
          website: user.website ?? "",
          shopName: user.shopname ?? "",
          memberSince: user.createdat
            ? new Date(user.createdat).toLocaleDateString(undefined, {
                month: "long",
                year: "numeric",
              })
            : "",
          stats: {
            ...mockProfile.stats,
            posts: Number(user.postCount ?? 0),
            followers: 0,
            following: 0,
            videos: profileVideos.length,
            reviews: profileReviews.length,
            reputation: profileReviews.length
              ? profileReviews.reduce((sum, review) => sum + review.rating, 0) /
                profileReviews.length
              : 0,
          },
          posts: profilePosts,
          videos: profileVideos,
          reviews: profileReviews,
          ads: [],
          about: {
            ...mockProfile.about,
            biography: user.aboutme ?? "",
            address: user.location ?? "",
            services: [],
            specializations: [],
            brands: [],
            languages: [],
          },
        });

        setIsOwner(owner);
      } catch (error) {
        console.error("Failed to load profile:", error);
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [username]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="flex-1">
        {loading ? (
          <div className="mx-auto max-w-7xl px-4 py-20 text-center text-muted-foreground">
            Loading profile…
          </div>
        ) : notFound ? (
          <div className="mx-auto max-w-7xl px-4 py-20 text-center">
            <h1 className="text-2xl font-semibold">Profile not found</h1>
            <p className="mt-2 text-muted-foreground">
              This user may not exist or their profile is unavailable.
            </p>
            <Button className="mt-6" onClick={() => window.history.back()}>
              Go back
            </Button>
          </div>
        ) : (
          <>
        <ProfileHero
          profile={profile}
          isOwner={isOwner}
          following={following}
          onToggleFollow={() => setFollowing((f) => !f)}
          onToggleOwner={() => setIsOwner((v) => !v)}
        />

        <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6">
          {/* Tabs */}
          <div className="sticky top-0 z-20 -mx-4 mb-6 border-b border-border bg-background/85 px-4 backdrop-blur sm:-mx-6 sm:px-6">
            <div className="scrollbar-none flex gap-1 overflow-x-auto">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`relative shrink-0 px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                    tab === t.id
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t.label}
                  {tab === t.id && (
                    <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="min-w-0 space-y-5">
              {tab === "posts" && <PostsTab profile={profile} />}
              {tab === "videos" && <VideosTab profile={profile} />}
              {tab === "reviews" && <ReviewsTab profile={profile} />}
              {tab === "about" && <AboutTab profile={profile} />}
              {tab === "ads" && <AdsTab profile={profile} />}
            </div>

            <ProfileSidebar />
          </div>
        </div>
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

/* ---------------- Hero ---------------- */

function ProfileHero({
  profile,
  isOwner,
  following,
  onToggleFollow,
  onToggleOwner,
}: {
  profile: Profile;
  isOwner: boolean;
  following: boolean;
  onToggleFollow: () => void;
  onToggleOwner: () => void;
}) {
  const stats = [
    { label: "Followers", value: profile.stats.followers },
    { label: "Following", value: profile.stats.following },
    { label: "Posts", value: profile.stats.posts },
    { label: "Videos", value: profile.stats.videos },
    { label: "Reputation", value: profile.stats.reputation },
    { label: "Reviews", value: profile.stats.reviews },
  ];

  return (
    <section>
      <div className="relative h-40 w-full overflow-hidden sm:h-56 lg:h-72">
        <img
          src={profile.cover}
          alt={`${profile.displayName} cover`}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-background/10" />
        <div className="absolute inset-x-0 bottom-0 h-1 bg-primary/70" />
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="-mt-12 sm:-mt-16">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div className="min-w-0">
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:gap-4">
                 <UserAvatar
  avatar={profile.avatar}
  firstName={profile.displayName.split(" ")[0]}
  lastName={profile.displayName.split(" ").slice(1).join(" ")}
  className="shrink-0 rounded-full border-4 border-background shadow-panel sm:h-32 sm:w-32"
/>
                <div className="min-w-0 pb-1">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <h1 className="truncate font-display text-2xl tracking-wide sm:text-4xl">
                      {profile.displayName}
                    </h1>
                    {profile.verified && (
                      <BadgeCheck className="h-5 w-5 shrink-0 text-primary" />
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="font-mono text-xs text-muted-foreground">
                      @{profile.username}
                    </span>
                    <Badge className="bg-primary/15 text-primary hover:bg-primary/15">
                      {profile.roleLabel}
                    </Badge>
                  </div>
                </div>
              </div>

              <p className="max-w-2xl pt-4 text-sm leading-relaxed text-muted-foreground">
                {profile.bio}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-primary" /> {profile.location}
                </span>
                {profile.shopName && (
                  <span className="inline-flex items-center gap-1.5">
                    <Wrench className="h-3.5 w-3.5 text-primary" /> {profile.shopName}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-primary" /> Member since{" "}
                  {profile.memberSince}
                </span>
                {profile.website && (
                  <a
                    href={`https://${profile.website}`}
                    className="inline-flex items-center gap-1.5 text-primary hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5" /> {profile.website}
                  </a>
                )}
                {profile.socials.map((s) => (
                  <a key={s.label} href={s.url} className="hover:text-foreground">
                    {s.label}
                  </a>
                ))}
              </div>
            </div>

            <ProfileActions
              isOwner={isOwner}
              following={following}
              onToggleFollow={onToggleFollow}
              onToggleOwner={onToggleOwner}
            />
          </div>

          {/* Stats */}
          <div className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-6">
            {stats.map((s) => (
              <div key={s.label} className="bg-card px-3 py-3 text-center">
                <div className="font-display text-xl tracking-wide sm:text-2xl">
                  {nf(s.value)}
                </div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  {s.label}
                </div>
              </div>
            ))}
          </div>

          {/* Reserved rail for future modules: stories, achievements, groups */}
          <div className="scrollbar-none mt-4 flex gap-2 overflow-x-auto pb-1">
            {["Stories", "Groups", "Events", "Clubs", "Saved", "Achievements", "Marketplace"].map(
              (f) => (
                <span
                  key={f}
                  className="shrink-0 rounded-full border border-dashed border-border px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-muted-foreground"
                >
                  {f} · soon
                </span>
              ),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function ProfileActions({
  isOwner,
  following,
  onToggleFollow,
  onToggleOwner,
}: {
  isOwner: boolean;
  following: boolean;
  onToggleFollow: () => void;
  onToggleOwner: () => void;
}) {
  const navigate = useNavigate();

  if (isOwner) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => navigate({ to: "/settings" })}>
          <Pencil className="h-4 w-4" /> Edit Profile
        </Button>
        <Button variant="outline" onClick={() => navigate({ to: "/dashboard" })}>
          <ShieldCheck className="h-4 w-4" /> Manage Account
        </Button>
        <Button variant="outline" size="icon" aria-label="Settings">
          <Settings className="h-4 w-4" />
        </Button>
        {/* <Button variant="ghost" size="sm" onClick={onToggleOwner}>
          Visitor view
        </Button> */}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        onClick={onToggleFollow}
        variant={following ? "outline" : "default"}
        className="min-w-28"
      >
        {following ? (
          <>
            <UserCheck className="h-4 w-4" /> Following
          </>
        ) : (
          <>
            <UserPlus className="h-4 w-4" /> Follow
          </>
        )}
      </Button>
      <Button variant="outline">
        <Send className="h-4 w-4" /> Message
      </Button>
      <Button variant="outline" className="hidden sm:inline-flex">
        <Users className="h-4 w-4" /> Invite to Group
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" aria-label="More options">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>
            <Share2 className="mr-2 h-4 w-4" /> Share Profile
          </DropdownMenuItem>
          <DropdownMenuItem className="sm:hidden">
            <Users className="mr-2 h-4 w-4" /> Invite to Group
          </DropdownMenuItem>
          <DropdownMenuItem className="text-destructive focus:text-destructive">
            <Flag className="mr-2 h-4 w-4" /> Report User
          </DropdownMenuItem>
          {/* <DropdownMenuItem onClick={onToggleOwner}>
            <Pencil className="mr-2 h-4 w-4" /> Owner view (demo)
          </DropdownMenuItem> */}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/* ---------------- Posts ---------------- */

function PostsTab({ profile }: { profile: Profile }) {
    console.log("POSTS TAB PROFILE:", profile.posts);
  if (profile.posts.length === 0) return <EmptyState label="No posts yet" />;
  return (
    <>
      {profile.posts.map((p) => (
        <PostCard key={p.id} profile={profile} post={p} />
      ))}
      <div className="py-6 text-center text-xs uppercase tracking-[0.18em] text-muted-foreground">
        Loading more posts…
      </div>
    </>
  );
}

function PostCard({ profile, post }: { profile: Profile; post: ProfilePost }) {
  const [liked, setLiked] = useState(Boolean((post as any).liked));
  const [likeCount, setLikeCount] = useState(post.likes);
  const [saved, setSaved] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<ProfileComment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  async function loadComments() {
    try {
      const response = await fetch(
        `${API_URL}/comments?post_id=${encodeURIComponent(post.id)}`,
        { credentials: "include" }
      );

      if (!response.ok) {
        throw new Error(`Failed to load comments: ${response.status}`);
      }

      const data = await response.json();

      function mapComment(comment: any): ProfileComment {
        const user = comment.user ?? {};
        const firstName = user.firstName ?? user.firstname ?? "";
        const lastName = user.lastName ?? user.lastname ?? "";
        const avatarValue = user.avatar;
        const avatar =
          typeof avatarValue === "string"
            ? avatarValue
            : avatarValue?.String ?? "";

        return {
          id: String(comment.id),
          author: `${firstName} ${lastName}`.trim() || "Member",
          avatar: avatar
            ? (/^https?:\/\//i.test(avatar) || avatar.startsWith("/")
                ? avatar.startsWith("/")
                  ? `${API_URL}${avatar}`
                  : avatar
                : `${API_URL}/${avatar.replace(/^backend\//, "")}`)
            : "",
          time: comment.created_at
            ? new Date(comment.created_at).toLocaleString()
            : "",
          text: comment.content ?? "",
          likes: Number(comment.likes ?? 0),
          replies: Array.isArray(comment.replies)
            ? comment.replies.map(mapComment)
            : [],
        };
      }

      setComments(Array.isArray(data) ? data.map(mapComment) : []);
      setCommentError("");
    } catch (error) {
      console.error("Failed to load profile comments:", error);
      setCommentError("Couldn't load comments. Please try again.");
    }
  }

  useEffect(() => {
    if (showComments) {
      void loadComments();
    }
  }, [showComments, post.id]);

  async function toggleLike() {
    const nextLiked = !liked;

    try {
      const response = await fetch(
        `${API_URL}/posts/${encodeURIComponent(post.id)}/like`,
        {
          method: nextLiked ? "POST" : "DELETE",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to update like: ${response.status}`);
      }

      setLiked(nextLiked);
      setLikeCount((count) => Math.max(0, count + (nextLiked ? 1 : -1)));
    } catch (error) {
      console.error("Failed to update profile post like:", error);
    }
  }

  async function submitComment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const content = commentText.trim();
    if (!content || submittingComment) return;

    setSubmittingComment(true);
    setCommentError("");

    try {
      const response = await fetch(`${API_URL}/comments`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          post_id: Number(post.id),
          content,
        }),
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Please sign in to comment."
            : `Failed to submit comment: ${response.status}`
        );
      }

      setCommentText("");
      await loadComments();
    } catch (error) {
      console.error("Failed to submit profile comment:", error);
      setCommentError(
        error instanceof Error ? error.message : "Couldn't post your comment."
      );
    } finally {
      setSubmittingComment(false);
    }
  }

  return (
    <article className="overflow-hidden rounded-xl border border-border bg-card shadow-panel transition-colors hover:border-primary/30">
      <div className="flex items-start gap-3 p-4">
        <ProfileLink username={profile.username}>
          <UserAvatar
  avatar={profile.avatar}
  firstName={profile.displayName.split(" ")[0]}
  lastName={profile.displayName.split(" ").slice(1).join(" ")}
  className="shrink-0 rounded-full border-4 border-background shadow-panel h-11 w-11"
/>
        </ProfileLink>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <ProfileLink username={profile.username}>
              <span className="truncate text-sm font-semibold hover:text-primary">
                {profile.displayName}
              </span>
            </ProfileLink>
            {profile.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-primary" />}
            <span className="text-xs text-muted-foreground">· {profile.roleLabel}</span>
          </div>
          <div className="text-xs text-muted-foreground">
            {post.time}
            {post.sponsored && (
              <span className="ml-2 uppercase tracking-[0.16em] text-primary">Sponsored</span>
            )}
          </div>
        </div>
        <Button variant="ghost" size="icon" aria-label="Post options">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </div>

      <p className="px-4 pb-3 text-sm leading-relaxed">{post.text}</p>

      {post.images && post.images.length > 0 && (
        <div
          className={`grid gap-0.5 ${post.images.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}
        >
          {post.images.map((src) => (
            <img
              key={src}
              src={src}
              alt=""
              loading="lazy"
              className="h-56 w-full object-cover sm:h-72"
            />
          ))}
        </div>
      )}

      {post.video && (
        <div className="relative">
          <img src={post.video} alt="" loading="lazy" className="h-60 w-full object-cover sm:h-80" />
          <div className="absolute inset-0 grid place-items-center bg-background/30">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-glow">
              <Play className="h-6 w-6" />
            </span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between px-4 py-2.5 text-xs text-muted-foreground">
        <span>{nf(likeCount)} likes</span>
        <span>
          {comments.length} comments · {post.shares} shares
        </span>
      </div>
      <Separator />

      <div className="grid grid-cols-4">
        <ActionButton
          active={liked}
          icon={<Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />}
          label="Like"
          onClick={toggleLike}
        />
        <ActionButton
          icon={<MessageCircle className="h-4 w-4" />}
          label="Comment"
          onClick={() => setShowComments((v) => !v)}
        />
        <ActionButton icon={<Share2 className="h-4 w-4" />} label="Share" />
        <ActionButton
          active={saved}
          icon={<Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />}
          label="Save"
          onClick={() => setSaved((v) => !v)}
        />
      </div>

      {showComments && (
        <>
          <Separator />
          <div className="space-y-4 p-4">
            {comments.map((comment) => (
              <CommentNode key={comment.id} comment={comment} depth={0} postId={post.id} onReplySubmitted={loadComments} />
            ))}

            {comments.length === 0 && !commentError && (
              <p className="text-sm text-muted-foreground">No comments yet. Start the conversation.</p>
            )}

            {commentError && (
              <p role="alert" className="text-sm text-destructive">
                {commentError}
              </p>
            )}

            <form onSubmit={submitComment} className="flex gap-2">
              <input
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                placeholder="Write a comment..."
                aria-label="Write a comment"
                maxLength={5000}
                className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
              <Button
                type="submit"
                size="sm"
                disabled={!commentText.trim() || submittingComment}
              >
                {submittingComment ? "Posting..." : "Post"}
              </Button>
            </form>
          </div>
        </>
      )}
    </article>
  );
}

function ActionButton({
  icon,
  label,
  onClick,
  active,
}: {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center gap-2 py-2.5 text-xs font-medium transition-colors hover:bg-accent ${
        active ? "text-primary" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function CommentNode({
  comment,
  depth,
  postId,
  onReplySubmitted,
}: {
  comment: ProfileComment;
  depth: number;
  postId: string;
  onReplySubmitted: () => Promise<void>;
}) {
  const [open, setOpen] = useState(true);
  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function submitReply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = replyText.trim();
    if (!content || submitting) return;

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/comments`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          post_id: Number(postId),
          parent_comment_id: Number(comment.id),
          content,
        }),
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Please sign in to reply."
            : `Reply failed (${response.status}).`
        );
      }

      setReplyText("");
      setReplying(false);
      await onReplySubmitted();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't submit reply.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={depth > 0 ? "relative border-l border-border/70 pl-4 sm:pl-6" : ""}>
      <div className="flex gap-3">
        <Avatar className="h-8 w-8 shrink-0">
          <AvatarImage src={comment.avatar} alt={comment.author} />
          <AvatarFallback>{comment.author.slice(0, 2)}</AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <div className="rounded-2xl bg-secondary/60 px-3.5 py-2">
            <div className="flex flex-wrap items-center gap-x-2">
              <span className="text-sm font-semibold">{comment.author}</span>
              <span className="text-[11px] text-muted-foreground">{comment.time}</span>
            </div>
            <p className="mt-0.5 whitespace-pre-wrap text-sm leading-relaxed">
              {comment.text}
            </p>
            {comment.image && (
              <img
                src={comment.image}
                alt=""
                loading="lazy"
                className="mt-2 max-h-60 rounded-md object-cover"
              />
            )}
          </div>

          <div className="mt-1 flex items-center gap-4 pl-1 text-xs text-muted-foreground">
            <span>Like{comment.likes > 0 ? ` · ${comment.likes}` : ""}</span>
            <button
              type="button"
              onClick={() => setReplying((value) => !value)}
              className="font-medium hover:text-foreground"
            >
              Reply
            </button>
            {comment.replies && comment.replies.length > 0 && (
              <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                className="font-medium hover:text-foreground"
              >
                {open ? "Hide" : "View"} {comment.replies.length}{" "}
                {comment.replies.length === 1 ? "reply" : "replies"}
              </button>
            )}
          </div>

          {replying && (
            <form onSubmit={submitReply} className="mt-2 flex gap-2">
              <input
                value={replyText}
                onChange={(event) => setReplyText(event.target.value)}
                placeholder={`Reply to ${comment.author}...`}
                aria-label={`Reply to ${comment.author}`}
                maxLength={5000}
                className="min-w-0 flex-1 rounded-full border border-border bg-background px-3 py-2 text-sm"
              />
              <Button
                type="submit"
                size="sm"
                disabled={!replyText.trim() || submitting}
              >
                {submitting ? "..." : "Reply"}
              </Button>
            </form>
          )}

          {error && <p role="alert" className="mt-1 text-xs text-destructive">{error}</p>}

          {open && comment.replies && comment.replies.length > 0 && (
            <div className="mt-3 space-y-3">
              {comment.replies.map((reply) => (
                <CommentNode
                  key={reply.id}
                  comment={reply}
                  depth={depth + 1}
                  postId={postId}
                  onReplySubmitted={onReplySubmitted}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Videos ---------------- */

function VideosTab({ profile }: { profile: Profile }) {
  if (profile.videos.length === 0) return <EmptyState label="No videos uploaded yet" />;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {profile.videos.map((v) => (
        <Link
          key={v.id}
          to="/tutorials/$id"
          params={{ id: v.id }}
          aria-label={`Watch tutorial: ${v.title}`}
          className="group block overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <div className="relative aspect-[9/13]">
            <video
              src={v.thumbnail}
              aria-label={v.title}
              muted
              playsInline
              preload="metadata"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-transparent" />
            <Badge
              className={
                v.isSponsored
                  ? "absolute left-2 top-2 border-amber-500/40 bg-amber-500 text-[10px] font-bold text-black hover:bg-amber-500"
                  : "absolute left-2 top-2 bg-background/80 text-[10px] text-foreground hover:bg-background/80"
              }
            >
              {v.isSponsored
                ? "SPONSORED"
                : (v.contentType ?? v.kind).replace(/_/g, " ").toUpperCase()}
            </Badge>
            <span className="absolute right-2 top-2 rounded bg-background/80 px-1.5 py-0.5 font-mono text-[10px]">
              {v.duration}
            </span>
            <div className="absolute inset-x-2 bottom-2">
              <p className="line-clamp-2 text-xs font-semibold leading-snug">{v.title}</p>
              <div className="flex flex-wrap items-center gap-x-3 pt-1 text-[10px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-3 w-3" /> {nf(v.views)}
                </span>
                {Number(v.reviewCount ?? 0) > 0 ? (
                  <>
                    <span
                      className="inline-flex items-center gap-1"
                      aria-label={`Average rating ${Number(v.rating ?? 0).toFixed(1)} out of 5`}
                    >
                      <Star className="h-3 w-3 fill-primary text-primary" />
                      {Number(v.rating ?? 0).toFixed(1)}
                    </span>
                    <span
                      className="inline-flex items-center gap-1"
                      aria-label={`${nf(v.reviewCount ?? 0)} reviews`}
                    >
                      <MessageCircle className="h-3 w-3" />
                      {nf(v.reviewCount ?? 0)}
                    </span>
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3 w-3" />
                    No ratings yet
                  </span>
                )}
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

/* ---------------- Reviews ---------------- */

function Stars({ rating, className = "" }: { rating: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${
            i <= Math.round(rating) ? "fill-primary text-primary" : "text-muted-foreground"
          }`}
        />
      ))}
    </span>
  );
}

function ReviewsTab({ profile }: { profile: Profile }) {
  if (profile.reviews.length === 0) return <EmptyState label="No reviews yet" />;
  const avg =
    profile.reviews.reduce((a, r) => a + r.rating, 0) / profile.reviews.length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-xl border border-border bg-card p-5 shadow-panel">
        <div className="text-center">
          <div className="font-display text-4xl tracking-wide text-primary">
            {avg.toFixed(1)}
          </div>
          <Stars rating={avg} />
        </div>
        <div className="min-w-0 text-sm text-muted-foreground">
          Based on {nf(profile.stats.reviews)} reviews across videos by{" "}
          <span className="text-foreground">{profile.shopName || profile.displayName}</span>.
        </div>
      </div>

      {profile.reviews.map((r) => (
        <div key={r.id} className="rounded-xl border border-border bg-card p-4 shadow-panel">
          <div className="flex items-start gap-3">
            <Avatar className="h-10 w-10 shrink-0">
              <AvatarImage src={r.avatar} alt={r.author} />
              <AvatarFallback>{r.author.slice(0, 2)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold">{r.author}</span>
                <Stars rating={r.rating} />
                <span className="text-xs text-muted-foreground">{r.date}</span>
              </div>
              {r.tutorialTitle && (
                <p className="pt-2 text-xs font-medium text-primary">
                  Video: {r.tutorialTitle}
                </p>
              )}
              <p className="pt-2 text-sm leading-relaxed text-muted-foreground">{r.body}</p>
              {r.response && (
                <div className="mt-3 rounded-lg border-l-2 border-primary bg-muted/40 p-3">
                  <div className="text-[11px] uppercase tracking-[0.16em] text-primary">
                    Response from {profile.displayName}
                  </div>
                  <p className="pt-1 text-sm leading-relaxed">{r.response}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------- About ---------------- */

function AboutTab({ profile }: { profile: Profile }) {
  const a = profile.about;
  return (
    <div className="space-y-4">
      <InfoCard title="Biography" icon={<Sparkles className="h-4 w-4" />}>
        <p className="text-sm leading-relaxed text-muted-foreground">{a.biography}</p>
      </InfoCard>

      {a.certifications.length > 0 && (
        <InfoCard title="Certifications" icon={<Award className="h-4 w-4" />}>
          <ChipList items={a.certifications} />
        </InfoCard>
      )}

      <InfoCard title="Experience" icon={<Briefcase className="h-4 w-4" />}>
        <p className="text-sm text-muted-foreground">{a.experience}</p>
        {a.garage && (
          <p className="pt-2 text-sm">
            <span className="text-muted-foreground">Garage: </span>
            {a.garage}
          </p>
        )}
      </InfoCard>

      {a.services.length > 0 && (
        <InfoCard title="Services offered" icon={<Wrench className="h-4 w-4" />}>
          <ChipList items={a.services} />
        </InfoCard>
      )}

      {a.hours.length > 0 && (
        <InfoCard title="Working hours" icon={<Clock className="h-4 w-4" />}>
          <dl className="space-y-1.5 text-sm">
            {a.hours.map((h) => (
              <div key={h.day} className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">{h.day}</dt>
                <dd className="font-mono text-xs">{h.time}</dd>
              </div>
            ))}
          </dl>
        </InfoCard>
      )}

      {(a.phone || a.email || a.address) && (
        <InfoCard title="Contact" icon={<Building2 className="h-4 w-4" />}>
          <div className="space-y-2 text-sm">
            {a.phone && (
              <p className="inline-flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-primary" /> {a.phone}
              </p>
            )}
            {a.email && (
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-primary" /> {a.email}
              </p>
            )}
            {a.address && (
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-primary" /> {a.address}
              </p>
            )}
          </div>
        </InfoCard>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <InfoCard title="Vehicle specializations" icon={<Car className="h-4 w-4" />}>
          <ChipList items={a.specializations} />
        </InfoCard>
        <InfoCard title="Brands serviced" icon={<Wrench className="h-4 w-4" />}>
          <ChipList items={a.brands} />
        </InfoCard>
      </div>

      <InfoCard title="Languages spoken" icon={<Languages className="h-4 w-4" />}>
        <ChipList items={a.languages} />
      </InfoCard>
    </div>
  );
}

function InfoCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-panel">
      <h2 className="flex items-center gap-2 pb-3 font-display text-lg tracking-wide">
        <span className="text-primary">{icon}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function ChipList({ items }: { items: string[] }) {
  if (items.length === 0)
    return <p className="text-sm text-muted-foreground">Not provided yet.</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((i) => (
        <span
          key={i}
          className="rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs"
        >
          {i}
        </span>
      ))}
    </div>
  );
}

/* ---------------- Ads ---------------- */

function AdsTab({ profile }: { profile: Profile }) {
  if (profile.ads.length === 0) return <EmptyState label="No campaigns published yet" />;
  return (
    <div className="space-y-4">
      {profile.ads.map((ad) => (
        <article
          key={ad.id}
          className="overflow-hidden rounded-xl border border-border bg-card shadow-panel transition-colors hover:border-primary/30"
        >
          <div className="flex items-center gap-2 px-4 pt-4 text-[11px] uppercase tracking-[0.16em] text-primary">
            <Megaphone className="h-3.5 w-3.5" /> Sponsored
          </div>
          <div className="p-4">
            <h3 className="font-display text-xl tracking-wide">{ad.title}</h3>
            <p className="pt-1 text-sm text-muted-foreground">{ad.body}</p>
          </div>
          <img src={ad.image} alt={ad.title} loading="lazy" className="h-56 w-full object-cover" />
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4">
            <div className="flex min-w-0 flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" /> {nf(ad.impressions)} impressions
              </span>
              <span className="inline-flex items-center gap-1">
                <MousePointerClick className="h-3.5 w-3.5" /> {nf(ad.clicks)} clicks
              </span>
            </div>
            <Button size="sm">{ad.cta}</Button>
          </div>
        </article>
      ))}
    </div>
  );
}

/* ---------------- Sidebar ---------------- */

function ProfileSidebar() {
  return (
    <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
      <SidebarCard title="Suggested accounts" icon={<UserPlus className="h-4 w-4" />}>
        <div className="space-y-3">
          {SUGGESTED.map((s) => (
            <div key={s.username} className="flex items-center gap-3">
              <ProfileLink username={s.username}>
                <Avatar className="h-9 w-9">
                  <AvatarImage src={s.avatar} alt={s.name} />
                  <AvatarFallback>{s.name.slice(0, 2)}</AvatarFallback>
                </Avatar>
              </ProfileLink>
              <div className="min-w-0 flex-1">
                <ProfileLink username={s.username}>
                  <span className="flex min-w-0 items-center gap-1 text-sm font-medium hover:text-primary">
                    <span className="truncate">{s.name}</span>
                    {s.verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-primary" />}
                  </span>
                </ProfileLink>
                <div className="truncate text-[11px] text-muted-foreground">
                  {s.role} · {nf(s.followers)} followers
                </div>
              </div>
              <Button size="sm" variant="outline" className="shrink-0">
                Follow
              </Button>
            </div>
          ))}
        </div>
      </SidebarCard>

      <SidebarCard title="Mutual followers" icon={<Users className="h-4 w-4" />}>
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {MUTUALS.map((m) => (
              <Avatar key={m.username} className="h-8 w-8 border-2 border-card">
                <AvatarImage src={m.avatar} alt={m.name} />
                <AvatarFallback>{m.name.slice(0, 2)}</AvatarFallback>
              </Avatar>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {MUTUALS[0].name} and {MUTUALS.length - 1} others you follow
          </p>
        </div>
      </SidebarCard>

      <SidebarCard title="Community activity" icon={<TrendingUp className="h-4 w-4" />}>
        <ul className="space-y-3">
          {ACTIVITY.map((a) => (
            <li key={a.id} className="flex gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <div className="min-w-0">
                <p className="text-xs leading-relaxed">{a.text}</p>
                <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  {a.kind} · {a.time}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </SidebarCard>
    </aside>
  );
}

function SidebarCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-card p-4 shadow-panel">
      <h2 className="flex items-center gap-2 pb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        <span className="text-primary">{icon}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

/* ---------------- Shared ---------------- */

export function ProfileLink({
  username,
  children,
}: {
  username: string;
  children: React.ReactNode;
}) {
  return (
    <Link to="/profile/$username" params={{ username }} className="min-w-0">
      {children}
    </Link>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border p-12 text-center">
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
