import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  Heart,
  MessageCircle,
  Play,
  Volume2,
  VolumeX,
  Wrench,
  Upload,
} from "lucide-react";
import { toast } from "sonner";

import { API_URL } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { PlatformLayout } from "@/components/platform-layout";
import { UserAvatar } from "@/components/community/user-avatar";

export const Route = createFileRoute("/autofeed")({
  head: () => ({
    meta: [
      { title: "AutoFeed — MotiZ" },
      {
        name: "description",
        content:
          "Discover automotive builds, repairs, driving and car culture across East Africa.",
      },
    ],
  }),
  component: AutoFeed,
});

type Tutorial = {
  id: string;
  mechanic_id: string;
  shopname: string;
  title: string;
  firstname: string;
  lastname?: string;
  avatar?: string;
  description: string;
  video_url: string;
  thumbnail: string;
  make: string;
  model: string;
  year: number;
  difficulty: string;
  category: string;
  content_type: string;
  is_sponsored: boolean;
  estimated_time: number;
  views: number;
  created_at: string;
};

type LikeState = {
  likes: number;
  liked: boolean;
};

function mediaUrl(path?: string) {
  if (!path) return undefined;

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds,
  ).padStart(2, "0")}`;
}

function AutoFeed() {
  const { user } = useAuth();

  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [likes, setLikes] = useState<Record<string, LikeState>>({});
  const [liking, setLiking] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [muted, setMuted] = useState(true);

  const feedRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Map<string, HTMLVideoElement>>(new Map());
  const manuallyPausedRef = useRef<Set<string>>(new Set());
  const activeVideoRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadFeed() {
      try {
        const response = await fetch(`${API_URL}/tutorials`, {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Unable to load automotive videos.");
        }

        const data: Tutorial[] = await response.json();

        if (cancelled) return;

        const publishedVideos = Array.isArray(data) ? data : [];
        setTutorials(publishedVideos);

        const likeResults = await Promise.all(
          publishedVideos.map(async (tutorial) => {
            try {
              const response = await fetch(
                `${API_URL}/tutorials/${tutorial.id}/likes`,
                { credentials: "include" },
              );

              if (!response.ok) return null;

              const result = await response.json();

              return {
                id: tutorial.id,
                state: {
                  likes: Number(result.likes) || 0,
                  liked: Boolean(result.liked),
                },
              };
            } catch {
              return null;
            }
          }),
        );

        if (cancelled) return;

        const initialLikes: Record<string, LikeState> = {};

        likeResults.forEach((result) => {
          if (result) initialLikes[result.id] = result.state;
        });

        setLikes(initialLikes);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong loading AutoFeed.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadFeed();

    return () => {
      cancelled = true;
    };
  }, []);

  // Keep exactly one video active; reset videos when they leave the feed center.
  useEffect(() => {
    const feed = feedRef.current;
    if (!feed || tutorials.length === 0) return;

    function updateActiveVideo() {
      const feedRect = feed.getBoundingClientRect();
      const feedCenter = feedRect.top + feedRect.height / 2;

      let activeId: string | null = null;
      let closestDistance = Infinity;

      videoRefs.current.forEach((video, id) => {
        const rect = video.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const distance = Math.abs(center - feedCenter);

        if (distance < closestDistance) {
          closestDistance = distance;
          activeId = id;
        }
      });

      const previousId = activeVideoRef.current;

      if (previousId !== activeId) {
        if (previousId) {
          const previousVideo = videoRefs.current.get(previousId);
          previousVideo?.pause();

          if (previousVideo) {
            previousVideo.currentTime = 0;
          }

          manuallyPausedRef.current.delete(previousId);
        }

        if (activeId) {
          manuallyPausedRef.current.delete(activeId);
        }

        activeVideoRef.current = activeId;
      }

      videoRefs.current.forEach((video, id) => {
        if (id === activeId) {
          if (!manuallyPausedRef.current.has(id) && video.paused) {
            void video.play().catch(() => {
              // Browser autoplay restrictions may prevent playback.
            });
          }
        } else {
          video.pause();

          if (video.currentTime !== 0) {
            video.currentTime = 0;
          }
        }
      });
    }

    feed.addEventListener("scroll", updateActiveVideo, { passive: true });
    window.addEventListener("resize", updateActiveVideo);

    updateActiveVideo();

    return () => {
      feed.removeEventListener("scroll", updateActiveVideo);
      window.removeEventListener("resize", updateActiveVideo);

      videoRefs.current.forEach((video) => {
        video.pause();
        video.currentTime = 0;
      });

      activeVideoRef.current = null;
    };
  }, [tutorials]);


  function togglePlayback(id: string) {
  const video = videoRefs.current.get(id);
  if (!video) return;

  // Make the clicked video the active one.
  activeVideoRef.current = id;
  manuallyPausedRef.current.delete(id);

  videoRefs.current.forEach((otherVideo, otherId) => {
    if (otherId !== id) {
      otherVideo.pause();
      otherVideo.currentTime = 0;
    }
  });

  if (video.paused) {
    void video.play().catch((error) => {
      console.error("Video playback failed:", error);
      toast.error("Unable to play this video.");
    });
  } else {
    manuallyPausedRef.current.add(id);
    video.pause();
  }
}

  function toggleMute() {
    setMuted((previous) => !previous);
  }

  async function toggleLike(tutorial: Tutorial) {
    if (!user) {
      toast.error("Sign in to like videos.");
      return;
    }

    if (liking.has(tutorial.id)) return;

    setLiking((previous) => new Set(previous).add(tutorial.id));

    try {
      const response = await fetch(
        `${API_URL}/tutorials/${tutorial.id}/like`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error("Unable to update your like.");
      }

      const result = await response.json();

      setLikes((previous) => ({
        ...previous,
        [tutorial.id]: {
          likes: Number(result.likes) || 0,
          liked: Boolean(result.liked),
        },
      }));
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update like.",
      );
    } finally {
      setLiking((previous) => {
        const next = new Set(previous);
        next.delete(tutorial.id);
        return next;
      });
    }
  }

  return (
    <PlatformLayout>
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">
              MotiZ
            </p>
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              AutoFeed
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              The automotive world, in motion.
            </p>
          </div>

          {user?.role === "mechanic" && (
            <Link
              to="/dashboard/upload"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              <Upload className="h-4 w-4" />
              Upload video
            </Link>
          )}
        </div>

        {loading ? (
          <div className="flex min-h-[55vh] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              <p className="mt-4 text-sm text-muted-foreground">
                Loading automotive videos...
              </p>
            </div>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-destructive/30 p-8 text-center">
            <p className="font-semibold">Couldn't load AutoFeed</p>
            <p className="mt-2 text-sm text-muted-foreground">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              Try again
            </button>
          </div>
        ) : tutorials.length === 0 ? (
          <div className="flex min-h-[55vh] flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 text-center">
            <Play className="h-10 w-10 text-muted-foreground" />
            <h2 className="mt-4 text-xl font-bold">
              The road is waiting.
            </h2>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              No published videos yet. Check back when creators share their
              builds, repairs and automotive stories.
            </p>
            {user?.role === "mechanic" && (
              <Link
                to="/dashboard/upload"
                className="mt-5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
              >
                Upload your first video
              </Link>
            )}
          </div>
        ) : (
          <div
            ref={feedRef}
            className="mx-auto h-[calc(100svh-11rem)] w-full max-w-2xl snap-y snap-mandatory overflow-y-auto overscroll-y-contain scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:h-[calc(100svh-8rem)]"
          >
            {tutorials.map((tutorial) => {
              const likeState = likes[tutorial.id] ?? {
                likes: 0,
                liked: false,
              };

              const creator =
                [tutorial.firstname, tutorial.lastname]
                  .filter(Boolean)
                  .join(" ") ||
                tutorial.shopname ||
                "MotiZ creator";

              const vehicle = [
                tutorial.year,
                tutorial.make,
                tutorial.model,
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <article
                  key={tutorial.id}
                  className="relative isolate h-full min-h-0 w-full flex-none snap-start snap-always overflow-hidden bg-black"
                >
                  <video
                    ref={(node) => {
                      if (node) {
                        videoRefs.current.set(tutorial.id, node);
                      } else {
                        videoRefs.current.delete(tutorial.id);
                      }
                    }}
                    data-video-id={tutorial.id}
                    src={mediaUrl(tutorial.video_url)}
                    poster={mediaUrl(tutorial.thumbnail)}
                    className="absolute inset-0 h-full w-full object-cover"
                    muted={muted}
                    loop
                    playsInline
                    preload="metadata"
                    onClick={() => togglePlayback(tutorial.id)}
                    onError={() => {
                      toast.error(`Could not load video: ${tutorial.title}`);
                    }}
                  />

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-black/30" />

                  <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                        {tutorial.category || "Automotive"}
                      </span>

                      {tutorial.is_sponsored && (
                        <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                          Sponsored
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={toggleMute}
                      aria-label={muted ? "Unmute videos" : "Mute videos"}
                      className="flex items-center gap-1 rounded-full bg-black/55 px-3 py-2 text-xs text-white backdrop-blur transition hover:bg-black/75"
                    >
                      {muted ? (
                        <VolumeX className="h-3.5 w-3.5" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" />
                      )}
                      {muted ? "Muted" : "Sound on"}
                    </button>
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 flex items-end gap-3 p-4 sm:p-5">
                    <div className="min-w-0 flex-1 text-white">
                      <div className="mb-3 flex items-center gap-3">
                        <UserAvatar
                          avatar={tutorial.avatar}
                          firstName={tutorial.firstname}
                          lastName={tutorial.lastname}
                          className="h-10 w-10 border border-white/30"
                        />

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold">
                            {creator}
                          </p>
                          <p className="text-xs text-white/65">
                            {tutorial.views.toLocaleString()} views
                          </p>
                        </div>
                      </div>

                      {vehicle && (
                        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-white/80">
                          <Wrench className="h-3.5 w-3.5" />
                          {vehicle}
                        </p>
                      )}

                      <h2 className="line-clamp-2 text-lg font-bold leading-snug sm:text-xl">
                        {tutorial.title}
                      </h2>

                      {tutorial.description && (
                        <p className="mt-2 line-clamp-2 text-sm text-white/75">
                          {tutorial.description}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-white/65">
                        {tutorial.difficulty && (
                          <span>{tutorial.difficulty}</span>
                        )}
                        {tutorial.estimated_time > 0 && (
                          <span>
                            {formatDuration(tutorial.estimated_time)}
                          </span>
                        )}
                      </div>

                      <Link
                        to="/tutorials/$id"
                        params={{ id: tutorial.id }}
                        className="mt-4 inline-flex h-9 items-center rounded-lg bg-white px-4 text-xs font-bold text-black transition hover:bg-white/85"
                      >
                        Watch details
                      </Link>
                    </div>

                    <div className="flex shrink-0 flex-col items-center gap-5 pb-2 text-white">
                      <button
                        type="button"
                        disabled={liking.has(tutorial.id)}
                        onClick={() => void toggleLike(tutorial)}
                        aria-label={likeState.liked ? "Unlike video" : "Like video"}
                        className="flex flex-col items-center gap-1 transition hover:scale-110 disabled:opacity-50"
                      >
                        <Heart
                          className={`h-7 w-7 ${
                            likeState.liked
                              ? "fill-red-500 text-red-500"
                              : "fill-white/10"
                          }`}
                        />
                        <span className="text-xs font-semibold">
                          {likeState.likes}
                        </span>
                      </button>

                      <Link
                        to="/tutorials/$id"
                        params={{ id: tutorial.id }}
                        aria-label="Open video reviews"
                        className="flex flex-col items-center gap-1 transition hover:scale-110"
                      >
                        <MessageCircle className="h-7 w-7" />
                        <span className="text-xs font-semibold">Reviews</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </PlatformLayout>
  );
}
