import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, Play, Share2, Bookmark, ShieldCheck, Wrench, ThumbsUp } from "lucide-react";
// import { tutorials, reviews } from "@/lib/mock-data";
import { useEffect, useState } from "react";
import { Navigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { API_URL } from "../lib/api";
import { PlatformLayout } from "@/components/platform-layout";

// import {UserAvatar} from  "@components/user-avatar"
import { UserAvatar } from "@/components/community/user-avatar";






export const Route = createFileRoute("/tutorials/$id")({
  

  loader: async ({ params }) => {
  const response = await fetch(
    `${API_URL}/tutorials/${params.id}`,
    {
      credentials: "include",
    }
  );

  console.log(response)

  if (!response.ok) {
    console.log(await response.text());
    throw new Error(`HTTP ${response.status}`);
  }

  const tutorial = await response.json();

  return { tutorial };
},
  head: ({ loaderData }) =>
    loaderData
      ? {
          meta: [
            { title: `${loaderData.tutorial.title} — WrenchHub` },
            { name: "description", content: loaderData.tutorial.problem },
            { property: "og:title", content: loaderData.tutorial.title },
            { property: "og:image", content: loaderData.tutorial.thumbnail },
          ],
        }
      : {},
  component: TutorialPage,
  notFoundComponent: () => (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-4xl">Tutorial not found</h1>
        <Button asChild className="mt-6">
          <Link to="/browse">Back to browse</Link>
        </Button>
      </div>
      <SiteFooter />
    </div>
  ),
  errorComponent: () => (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl">Something broke</h1>
      </div>
      <SiteFooter />
    </div>
  ),
});

function TutorialPage() {
  
  const { tutorial: t } = Route.useLoaderData();

 type Review = {
  id: string;
  firstname: string;
  rating: number;
  comment: string;
  created_at: string;
};
const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);

  const [selectedRating, setSelectedRating] = useState(5);
const [comment, setComment] = useState("");

const [likes,setLikes]=useState(0);
const [liked,setLiked]=useState(false);

const loadLikes = async () => {
    const res = await fetch(
        `${API_URL}/tutorials/${t.id}/likes`,
        {
            credentials:"include",
        }
    );

    const data = await res.json();

    setLikes(data.likes);
    setLiked(data.liked);
};

const toggleLike = async () => {

    const res = await fetch(
        `${API_URL}/tutorials/${t.id}/like`,
        {
            method:"POST",
            credentials:"include",
        }
    );

    const data = await res.json();

    setLikes(data.likes);
    setLiked(data.liked);
};

  // const related = tutorials.filter((x) => x.id !== t.id).slice(0, 3);

  useEffect(() => {
  loadReviews();
  loadLikes();
}, [t.id]);

const loadReviews = async () => {
  try {
    const [reviewsRes, ratingRes] = await Promise.all([
      fetch(`${API_URL}/tutorials/${t.id}/reviews`, {
        credentials: "include",
      }),
      fetch(`${API_URL}/tutorials/${t.id}/rating`, {
        credentials: "include",
      }),
    ]);

    const reviewsData = await reviewsRes.json();
    const ratingData = await ratingRes.json();

    console.log(reviewsData)

    setReviews(reviewsData);
    setRating(ratingData.rating);
    setReviewCount(ratingData.reviews);
  } catch (err) {
    console.error(err);
  }
};

const submitReview = async () => {
  try {
    const response = await fetch(
      `${API_URL}/tutorials/${t.id}/reviews`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rating: selectedRating,
          comment,
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to submit review");
    }

    setComment("");
    setSelectedRating(5);

    await loadReviews();

    toast.success("Review submitted!");
  } catch (err) {
    console.error(err);
    toast.error("Failed to submit review");
  }
};

  return (
    <PlatformLayout>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-black">
            <video
    controls
    className="h-full w-full object-cover"
    src={`${API_URL}${t.video_url}`}
/>

            {/* <div className="absolute inset-0 flex items-center justify-center">
              <button className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow transition hover:scale-105">
                <Play className="h-9 w-9 fill-current" />
              </button>
            </div> */}
            <div className="absolute bottom-4 right-4 rounded bg-background/80 px-2 py-1 font-mono text-sm backdrop-blur">
              {Math.floor(t.estimated_time / 60)}:
{String(t.estimated_time % 60).padStart(2, "0")}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {/* <Badge>{t.vehicle}</Badge> */}
            <Badge>
              {t.year} {t.make} {t.model}
            </Badge>
            <Badge variant="outline">{t.difficulty}</Badge>
            {t.premium && <Badge className="bg-primary text-primary-foreground">PRO</Badge>}
            {/* {t.tags.map((tag: string) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))} */}
          </div>

          <h1 className="mt-4 font-display text-3xl md:text-4xl">{t.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-primary text-primary" /> {rating.toFixed(1)} ({reviewCount} reviews)
            </span>
            <span>{t.views.toLocaleString()} views</span>
            <span>· {t.uploadedAt}</span>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <Button onClick={toggleLike}>
    <ThumbsUp
        className={`h-4 w-4 ${
            liked
                ? "fill-black text-primary"
                : ""
        }`}
    />
    {likes}
</Button>
            <Button variant="outline">
              <Bookmark className="h-4 w-4" /> Save
            </Button>
            <Button variant="outline">
              <Share2 className="h-4 w-4" /> Share
            </Button>
          </div>

            <h3 className="mt-6 font-display text-xl">{new Date(t.created_at).toLocaleDateString()}</h3>
          <section className="panel mt-8 rounded-lg p-6">
            <h2 className="font-display text-2xl">The problem</h2>
            <p className="mt-2 text-muted-foreground">{t.description}</p>
            {/* <p className="mt-2 space-y-1.5 text-sm text-muted-foreground"> */}
              {/* {t?.description} */}
            {/* </p> */}
          </section>

          <section className="mt-8">
            <h2 className="font-display text-2xl">Reviews</h2>
            <div className="mt-4 space-y-4">
             {!reviews || reviews.length === 0 ? (
  <p className="text-muted-foreground">
    No reviews yet.
  </p>
) : (
  reviews.map((review) => (
    <div
      key={review.id}
      className="panel rounded-lg p-5"
    >
      <div className="flex items-center justify-between">
        <div className="font-medium">
          {review.firstname}
        </div>

        <div className="flex text-primary">
          {Array.from({ length: review.rating }).map((_, i) => (
            <Star
              key={i}
              className="h-4 w-4 fill-current"
            />
          ))}
        </div>
      </div>

      <p className="mt-2 text-sm text-muted-foreground">
        {review.comment}
      </p>
    </div>
  ))
)}
            </div>
            <div className="panel mt-6 rounded-lg p-6">
  <h3 className="font-display text-xl">
    Leave a review
  </h3>

  <div className="mt-4 flex gap-1">
    {Array.from({ length: 5 }).map((_, index) => (
      <button
        key={index}
        type="button"
        onClick={() => setSelectedRating(index + 1)}
      >
        <Star
          className={`h-7 w-7 ${
            index < selectedRating
              ? "fill-primary text-primary"
              : "text-muted-foreground"
          }`}
        />
      </button>
    ))}
  </div>

  <textarea
    className="mt-4 w-full rounded-md border border-border bg-background p-3"
    rows={4}
    value={comment}
    onChange={(e) => setComment(e.target.value)}
    placeholder="Tell others about this repair..."
  />

  <Button
    className="mt-4"
    onClick={submitReview}
  >
    Submit Review
  </Button>
</div>
          </section>
        </div>

        <aside className="space-y-6">
          <div className="panel rounded-lg p-6">
            <div className="flex items-center gap-3">
                <Link
                          to="/profile/$username"
                          params={{ username: t.firstname + t.lastname}}
                          className="shrink-0"
                          aria-label={`View ${t?.user?.firstName ?? "user"}'s profile`}
                        >
                
                <UserAvatar
  avatar={t?.avatar ?? ""}
  firstName={t?.firstname ?? ""}
  lastName=""
  className="shrink-0 rounded-full border-4 border-background shadow-panel h-11 w-11"
/>
</Link>
              <div>
                <Link
                          to="/profile/$username"
                          params={{ username: t.firstname + t.lastname}}
                          className="shrink-0"
                          aria-label={`View ${t?.user?.firstName ?? "user"}'s profile`}
                        >
                <div className="font-semibold">{t?.firstname} {t.lastname}</div>
                </Link>
                <div className="text-xs text-muted-foreground">{t?.shopname}</div>
              </div>
            </div>
           <div className="mt-4 rounded-md border border-border p-3">
  <div className="flex items-center gap-2 text-sm">
    <ShieldCheck className="h-4 w-4 text-primary" />
    <span>Verified Mechanic</span>
  </div>

  <p className="mt-2 text-xs text-muted-foreground">
    Tutorials published by this mechanic are reviewed by the MotiZ team
    before becoming publicly available.
  </p>
</div>
          </div>

          <div className="panel rounded-lg p-6">
            <div className="text-xs uppercase tracking-widest text-primary">// Related</div>
            <h3 className="mt-1 font-display text-lg">More like this</h3>
            <div className="mt-4 space-y-3">
            
            </div>
          </div>
        </aside>
      </div>
      </PlatformLayout>
      
  );
}
