import { createFileRoute, Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Eye, MoreVertical, Star, Video, Upload, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { API_URL } from "../lib/api";

type Tutorial = {
  id: string;
  title: string;
  description: string;
  video_url: string;
  thumbnail: string;
  make: string;
  model: string;
  year: number;
  difficulty: string;
  estimated_time: number;
  status: string;
  is_sponsored: boolean;
  created_at: string;
};

export const Route = createFileRoute("/dashboard/content")({
  component: ContentPage,
});

function formatDuration(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function ContentPage() {
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchTutorials() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/tutorials/me`, {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error(
            response.status === 401
              ? "Your session has expired. Please sign in again."
              : `Unable to load your tutorials (${response.status}).`
          );
        }

        const data: unknown = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("The server returned an unexpected response.");
        }

        if (!cancelled) {
          setTutorials(data as Tutorial[]);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading your tutorials."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchTutorials();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs uppercase tracking-[0.25em] text-primary">
          // Library
        </div>
        <h1 className="mt-1 font-display text-4xl">Your content</h1>
        <p className="text-muted-foreground">
          Edit, unlist, or replace anything you've uploaded.
        </p>
      </div>

      <section className="panel rounded-lg">
        <div className="flex items-center justify-between border-b border-border p-5">
          <h2 className="flex items-center gap-2 font-display text-2xl">
            <Video className="h-5 w-5 text-primary" />
            Tutorials
          </h2>
          <span className="text-sm text-muted-foreground">
            {loading ? "Loading..." : `${tutorials.length} uploaded`}
          </span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm">Loading your tutorials...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <p className="font-medium">Couldn't load your content</p>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              {error}
            </p>
            <Button
              className="mt-5"
              variant="outline"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              Try again
            </Button>
          </div>
        ) : tutorials.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Video className="h-8 w-8 text-primary" />
            </div>

            <h3 className="font-display text-2xl">
              Your library is waiting
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              You haven't uploaded any tutorials yet. Share your automotive
              knowledge with the MotiZ community by uploading your first video.
            </p>

            <Button asChild className="mt-6">
              <Link to="/dashboard/upload">
                <Upload className="mr-2 h-4 w-4" />
                Upload your first tutorial
              </Link>
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {tutorials.map((t) => (
              <div key={t.id} className="flex items-center gap-4 p-4">
                <video
                  className="h-14 w-24 rounded object-cover"
                  muted
                  preload="metadata"
                  poster={t.thumbnail ? `${API_URL}${t.thumbnail}` : undefined}
                >
                  <source
                    src={`${API_URL}${t.video_url}`}
                    type="video/mp4"
                  />
                </video>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{t.difficulty}</Badge>
                    {t.is_sponsored && (
                      <Badge className="bg-primary text-primary-foreground">
                        PRO
                      </Badge>
                    )}
                  </div>
                  <div className="mt-1 truncate font-medium">{t.title}</div>
                  <div className="text-xs text-muted-foreground">{t.make}</div>
                </div>

                <div className="hidden gap-6 text-xs sm:flex">
                  <Stat icon={Star} value={`${t.model} (${t.year})`} />
                </div>

                <span>{formatDuration(t.estimated_time)}</span>

                <Button variant="ghost" size="icon">
                  <Edit className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ icon: Icon, value }: { icon: typeof Eye; value: string }) {
  return (
    <div className="flex items-center gap-1 text-muted-foreground">
      <Icon className="h-3 w-3" />
      {value}
    </div>
  );
}
