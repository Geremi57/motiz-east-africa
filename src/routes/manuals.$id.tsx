import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  Download,
  ShieldCheck,
  Star,
  Lock,
  CheckCircle2,
  FileText,
} from "lucide-react";
import { manuals } from "@/lib/mock-data";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/manuals/$id")({
  loader: ({ params }) => {
    const m = manuals.find((x) => x.id === params.id);
    if (!m) throw notFound();
    return { manual: m };
  },
  head: ({ loaderData }) =>
    loaderData
      ? {
          meta: [
            { title: `${loaderData.manual.title} — WrenchHub` },
            { name: "description", content: `Service manual for ${loaderData.manual.vehicle} ${loaderData.manual.year}` },
            { property: "og:image", content: loaderData.manual.cover },
          ],
        }
      : {},
  component: ManualDetail,
  notFoundComponent: () => (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-4xl">Manual not found</h1>
        <Button asChild className="mt-6">
          <Link to="/manuals">Back to library</Link>
        </Button>
      </div>
      <SiteFooter />
    </div>
  ),
  errorComponent: () => (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="px-4 py-24 text-center font-display text-3xl">Something broke</div>
      <SiteFooter />
    </div>
  ),
});

function ManualDetail() {
  const { manual: m } = Route.useLoaderData();
  const { user, toggleSubscription } = useAuth();
  const hasAccess = user?.subscribed === true;

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 lg:grid-cols-[400px_1fr]">
        <div>
          <div className="panel relative overflow-hidden rounded-lg">
            <img src={m.cover} alt={m.title} className="aspect-[3/4] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent" />
            <div className="absolute bottom-4 left-4 right-4">
              <Badge className="bg-primary text-primary-foreground">{m.category}</Badge>
              <div className="mt-2 font-display text-3xl leading-tight text-white">{m.vehicle}</div>
              <div className="text-sm text-white/80">{m.year}</div>
            </div>
          </div>
        </div>

        <div>
          <div className="text-xs uppercase tracking-widest text-primary">// Service manual</div>
          <h1 className="mt-2 font-display text-4xl md:text-5xl">{m.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-primary text-primary" /> {m.rating} ({m.reviews} reviews)
            </span>
            <span>{m.downloads.toLocaleString()} downloads</span>
            <span className="flex items-center gap-1">
              <BookOpen className="h-4 w-4" /> {m.pages} pages
            </span>
          </div>

          <div className="panel mt-6 grid gap-4 rounded-lg p-6 md:grid-cols-2">
            <div className="rounded-md border border-border bg-background p-5">
              <div className="text-xs uppercase tracking-widest text-muted-foreground">One-time</div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="font-display text-5xl text-primary">${m.price}</span>
                <span className="text-sm text-muted-foreground">/ lifetime</span>
              </div>
              <ul className="mt-4 space-y-1.5 text-sm">
                {["Full PDF download", "Lifetime updates", "Email support from author"].map((l) => (
                  <li key={l} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" /> {l}
                  </li>
                ))}
              </ul>
              <Button className="mt-5 w-full">
                <Download className="h-4 w-4" /> Buy now — ${m.price}
              </Button>
            </div>

            <div className="rounded-md border border-primary/40 bg-primary/5 p-5">
              <div className="flex items-center justify-between">
                <div className="text-xs uppercase tracking-widest text-primary">Pro subscription</div>
                <Badge className="bg-primary text-primary-foreground">BEST VALUE</Badge>
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="font-display text-5xl">$19</span>
                <span className="text-sm text-muted-foreground">/ month</span>
              </div>
              <ul className="mt-4 space-y-1.5 text-sm">
                {["Unlimited manuals", "Pro-only tutorials", "Cancel anytime"].map((l) => (
                  <li key={l} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" /> {l}
                  </li>
                ))}
              </ul>
              {hasAccess ? (
                <Button variant="outline" className="mt-5 w-full" onClick={toggleSubscription}>
                  <CheckCircle2 className="h-4 w-4 text-primary" /> You're subscribed
                </Button>
              ) : (
                <Button className="mt-5 w-full" onClick={user ? toggleSubscription : undefined} asChild={!user}>
                  {user ? (
                    <>Start Pro trial</>
                  ) : (
                    <Link to="/auth" search={{ mode: "signup" }}>Start Pro trial</Link>
                  )}
                </Button>
              )}
            </div>
          </div>

          <section className="panel mt-8 rounded-lg p-6">
            <h2 className="font-display text-2xl">Inside the manual</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                "Engine — full teardown & rebuild",
                "Electrical wiring diagrams",
                "Torque specs & fastener charts",
                "Diagnostic flowcharts",
                "OEM part numbers",
                "Maintenance schedules",
              ].map((s) => (
                <div key={s} className="flex items-center gap-3 rounded-md border border-border bg-background p-3 text-sm">
                  <FileText className="h-4 w-4 text-primary" /> {s}
                </div>
              ))}
            </div>
          </section>

          <section className="mt-8 flex items-center gap-4 rounded-lg border border-border bg-card/50 p-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
              {m.mechanic[0]}
            </div>
            <div className="flex-1">
              <div className="font-semibold">{m.mechanic}</div>
              <div className="text-xs text-muted-foreground">Author · Verified Mechanic</div>
            </div>
            <div className="flex items-center gap-1 text-xs text-primary">
              <ShieldCheck className="h-4 w-4" /> Verified
            </div>
          </section>

          {!hasAccess && (
            <div className="mt-6 flex items-center gap-3 rounded-md border border-dashed border-primary/40 bg-primary/5 p-4 text-sm">
              <Lock className="h-4 w-4 text-primary" />
              Subscribe or purchase to unlock the full PDF and chapter previews.
            </div>
          )}
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
