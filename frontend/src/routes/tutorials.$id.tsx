import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, Play, Share2, Bookmark, ShieldCheck, Wrench, ThumbsUp } from "lucide-react";
import { tutorials, reviews } from "@/lib/mock-data";
import { useEffect, useState } from "react";
import { Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/tutorials/$id")({
  

  loader: async ({ params }) => {
  const response = await fetch(
    `http://localhost:8080/tutorials/${params.id}`,
    {
      credentials: "include",
    }
  );

  if (!response.ok) throw notFound();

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
  useEffect(() => {
    const getUser = async () => {
      const response = await fetch("http://localhost:8080/me", {
        credentials: "include",
      });
  
      if (!response.ok) {
  
        return;
      }
  
      const data = await response.json();
  
      setUser(data);
      setLoading(false);
    };
  
    getUser();
  }, []);

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { tutorial: t } = Route.useLoaderData();
  const related = tutorials.filter((x) => x.id !== t.id).slice(0, 3);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-black">
            <video
    controls
    className="h-full w-full object-cover"
    src={`http://localhost:8080${t.video_url}`}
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
            <Badge>{t.vehicle}</Badge>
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
              <Star className="h-4 w-4 fill-primary text-primary" /> {t.rating} ({t.reviews} reviews)
            </span>
            {/* <span>{t.views.toLocaleString()} views</span> */}
            <span>· {t.uploadedAt}</span>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <Button>
              <ThumbsUp className="h-4 w-4" /> Helpful (218)
            </Button>
            <Button variant="outline">
              <Bookmark className="h-4 w-4" /> Save
            </Button>
            <Button variant="outline">
              <Share2 className="h-4 w-4" /> Share
            </Button>
          </div>

          <section className="panel mt-8 rounded-lg p-6">
            <h2 className="font-display text-2xl">The problem</h2>
            <p className="mt-2 text-muted-foreground">{t.problem}</p>
            <h3 className="mt-6 font-display text-xl">What you'll learn</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
              {["How to confirm the diagnosis", "Tools and torque specs", "Common mistakes to avoid", "When to escalate to a shop"].map(
                (i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-2 h-1 w-1 flex-shrink-0 rounded-full bg-primary" /> {i}
                  </li>
                ),
              )}
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="font-display text-2xl">Reviews</h2>
            <div className="mt-4 space-y-4">
              {reviews.slice(0, 3).map((r) => (
                <div key={r.id} className="panel rounded-lg p-5">
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{r.author}</div>
                    <div className="flex text-primary">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{r.body}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <div className="panel rounded-lg p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
                {user?.firstname[0]}
              </div>
              <div>
                <div className="font-semibold">{user?.firstname}</div>
                <div className="text-xs text-muted-foreground">{user?.shopname}</div>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-xs text-primary">
              <ShieldCheck className="h-4 w-4" /> Verified Mechanic · 12 yrs
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div>
                <div className="font-display text-xl">142</div>
                <div className="text-muted-foreground">Tutorials</div>
              </div>
              <div>
                <div className="font-display text-xl">4.9★</div>
                <div className="text-muted-foreground">Rating</div>
              </div>
              <div>
                <div className="font-display text-xl">18K</div>
                <div className="text-muted-foreground">Subs</div>
              </div>
            </div>
            <Button className="mt-4 w-full">
              <Wrench className="h-4 w-4" /> Follow mechanic
            </Button>
          </div>

          <div className="panel rounded-lg p-6">
            <div className="text-xs uppercase tracking-widest text-primary">// Related</div>
            <h3 className="mt-1 font-display text-lg">More fixes like this</h3>
            <div className="mt-4 space-y-3">
              {related.map((r) => (
                <Link
                  key={r.id}
                  to="/tutorials/$id"
                  params={{ id: r.id }}
                  className="group flex gap-3"
                >
                  <img src={r.thumbnail} alt="" className="h-16 w-24 flex-shrink-0 rounded object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="line-clamp-2 text-sm font-medium group-hover:text-primary">
                      {r.title}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">{r.mechanic}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
      <SiteFooter />
    </div>
  );
}
