import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { API_URL } from "../../lib/api";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../../components/ui/alert-dialog";
import { toast } from "sonner";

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
  category: string;
  content_type: string;
  estimated_time: number;
  status: string;
  firstname: string;
  lastname: string;
  shopname: string;
  avatar: string;
  created_at: string;
};

export const Route = createFileRoute("/admin/tutorials/$id")({
  loader: async ({ params }) => {
    const response = await fetch(
      `${API_URL}/admin/tutorials/${params.id}`,
      { credentials: "include" },
    );

    if (!response.ok) {
      const responseBody = await response.text();

      throw new Error(
        `Admin tutorial request failed (${response.status}): ${
          responseBody || response.statusText
        }`,
      );
    }

    return {
      tutorial: (await response.json()) as Tutorial,
    };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { tutorial } = Route.useLoaderData();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const updateStatus = async (status: "published" | "rejected") => {
    setProcessing(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/admin/tutorials/${tutorial.id}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        },
      );

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Your session has expired. Please log in again."
            : response.status === 403
              ? "You are not authorized to moderate tutorials."
              : "Failed to update tutorial status.",
        );
      }

      toast.success(
        status === "published"
          ? "Tutorial approved successfully."
          : "Tutorial rejected successfully.",
      );

      await navigate({ to: "/dashboard" });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";
      setError(message);
      toast.error(message);
    } finally {
      setProcessing(false);
    }
  };

  const mechanicName =
    [tutorial.firstname, tutorial.lastname].filter(Boolean).join(" ") ||
    "Unknown mechanic";

  const submittedDate = tutorial.created_at
    ? new Date(tutorial.created_at).toLocaleDateString(undefined, {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Unknown date";

  const statusLabel =
    tutorial.status.charAt(0).toUpperCase() + tutorial.status.slice(1);

  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 p-4 pb-12 md:p-8">
      {/* Page heading */}
      <header className="space-y-5">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <span aria-hidden="true">←</span>
          Back to dashboard
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
              Content moderation
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
              Review submission
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Watch the tutorial and review its details before making a
              moderation decision.
            </p>
          </div>

          <Badge
            variant={tutorial.status === "pending" ? "secondary" : "outline"}
            className="w-fit px-3 py-1 text-sm"
          >
            {statusLabel}
          </Badge>
        </div>
      </header>

      {/* Main review layout */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Video and title */}
        <section className="min-w-0 space-y-5">
          <div className="overflow-hidden rounded-xl border border-border bg-black shadow-sm">
            <video
              controls
              playsInline
              preload="metadata"
              poster={
                tutorial.thumbnail
                  ? `${API_URL}${tutorial.thumbnail}`
                  : undefined
              }
              className="aspect-video max-h-[650px] w-full bg-black object-contain"
              src={`${API_URL}${tutorial.video_url}`}
            >
              Your browser does not support video playback.
            </video>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              <span>{tutorial.category || "Uncategorised"}</span>
              <span aria-hidden="true">·</span>
              <span>{tutorial.content_type || "Tutorial"}</span>
            </div>

            <h2 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
              {tutorial.title}
            </h2>

            <p className="text-sm text-muted-foreground">
              {tutorial.make} {tutorial.model}
              {tutorial.year ? ` · ${tutorial.year}` : ""}
            </p>
          </div>

          {/* Description */}
          <section className="rounded-xl border border-border bg-card p-5 md:p-6">
            <h3 className="font-display text-lg font-semibold">
              About this tutorial
            </h3>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
              {tutorial.description || "No description provided."}
            </p>
          </section>
        </section>

        {/* Submission information */}
        <aside className="space-y-5">
          <section className="rounded-xl border border-border bg-card p-5">
            <h3 className="font-display text-lg font-semibold">
              Submission details
            </h3>

            <div className="mt-5 space-y-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Submitted by
                </p>
                <div className="mt-2 flex items-center gap-3">
                  {tutorial.avatar ? (
                    <img
                      src={`${API_URL}${tutorial.avatar}`}
                      alt=""
                      className="h-11 w-11 rounded-full border border-border object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-sm font-semibold">
                      {mechanicName.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {mechanicName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {tutorial.shopname || "Independent mechanic"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-border" />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Vehicle make</p>
                  <p className="mt-1 text-sm font-medium">
                    {tutorial.make || "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Model</p>
                  <p className="mt-1 text-sm font-medium">
                    {tutorial.model || "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Year</p>
                  <p className="mt-1 text-sm font-medium">
                    {tutorial.year || "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Difficulty</p>
                  <p className="mt-1 text-sm font-medium">
                    {tutorial.difficulty || "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Category</p>
                  <p className="mt-1 text-sm font-medium">
                    {tutorial.category || "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Content type</p>
                  <p className="mt-1 text-sm font-medium">
                    {tutorial.content_type || "Not specified"}
                  </p>
                </div>
              </div>

              <div className="border-t border-border" />

              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">Estimated time</p>
                <p className="text-sm font-medium">
                  {tutorial.estimated_time
                    ? `${tutorial.estimated_time} min`
                    : "Not specified"}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">Submitted on</p>
                <p className="text-right text-sm font-medium">
                  {submittedDate}
                </p>
              </div>
            </div>
          </section>

          {/* Moderation actions */}
          <section className="space-y-4 rounded-xl border border-border bg-card p-5">
            <div>
              <h3 className="font-display text-lg font-semibold">
                Moderation decision
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Review the submission carefully before approving or rejecting
                it.
              </p>
            </div>

            {tutorial.status === "pending" ? (
              <div className="space-y-3">
                <Button
                  className="w-full"
                  disabled={processing}
                  onClick={() => updateStatus("published")}
                >
                  {processing ? "Processing..." : "Approve tutorial"}
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="destructive"
                      className="w-full"
                      disabled={processing}
                    >
                      Reject tutorial
                    </Button>
                  </AlertDialogTrigger>

                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Reject this tutorial?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        You are about to reject "{tutorial.title}". This will
                        change its moderation status to rejected. Are you sure
                        you want to continue?
                      </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                      <AlertDialogCancel disabled={processing}>
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        disabled={processing}
                        onClick={() => updateStatus("rejected")}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        {processing ? "Rejecting..." : "Confirm rejection"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            ) : (
              <div className="rounded-lg bg-muted p-4">
                <p className="text-sm font-medium">
                  This tutorial has already been reviewed.
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  No further moderation actions are available.
                </p>
              </div>
            )}

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
