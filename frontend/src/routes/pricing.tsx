import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, Zap, Wrench, Crown } from "lucide-react";
import { ComingSoon } from "../components/ui/coming-soon";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — WrenchHub" },
      { name: "description", content: "Free for browsing tutorials. Pro subscription unlocks every manual. Mechanics keep 80%." },
    ],
  }),
  component: Pricing,
});

const tiers = [
  {
    name: "Driver",
    price: "Free",
    sub: "for life",
    icon: Wrench,
    features: [
      ["Browse all tutorials", true],
      ["Save fixes to your garage", true],
      ["Ask in community", true],
      ["Buy single manuals", true],
      ["Full manual library", false],
      ["Pro-only tutorials", false],
    ] as const,
    cta: "Get started",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$19",
    sub: "per month",
    icon: Crown,
    features: [
      ["Everything in Driver", true],
      ["Unlimited manual downloads", true],
      ["Pro-only tutorials", true],
      ["Priority community answers", true],
      ["Offline manuals (PDF)", true],
      ["New manuals every week", true],
    ] as const,
    cta: "Start 7-day trial",
    highlight: true,
  },
  {
    name: "Shop",
    price: "$49",
    sub: "per month / shop",
    icon: Zap,
    features: [
      ["Everything in Pro", true],
      ["Up to 5 mechanic seats", true],
      ["Verified Shop badge", true],
      ["Featured in local search", true],
      ["Customer review widget", true],
      ["Priority manual requests", true],
    ] as const,
    cta: "Talk to sales",
    highlight: false,
  },
];

function Pricing() {
  return (
    <div className="min-h-screen">
       <SiteHeader />
        <div className="fixed inset-0 overflow-hidden">
          <ComingSoon
    title="Pricing"
    description="Connect with mechanics, ask repair questions, create local groups and share your automotive knowledge."
/>
          <div className="pointer-events-none select-none blur-sm">
      <section className="mx-auto max-w-7xl px-4 py-20 text-center">
        <div className="text-xs uppercase tracking-[0.25em] text-primary">// Pricing</div>
        <h1 className="mt-2 font-display text-5xl md:text-6xl">Pay for the wrench, not the platform.</h1>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          Free to browse. Pro unlocks the whole library. Mechanics keep 80% of every manual sold.
        </p>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {tiers.map((t) => (
            <div
              key={t.name}
              className={`panel relative flex flex-col rounded-xl p-8 text-left ${
                t.highlight ? "border-primary shadow-glow" : ""
              }`}
            >
              {t.highlight && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground">
                  MOST POPULAR
                </Badge>
              )}
              <div className="flex items-center gap-2">
                <t.icon className="h-5 w-5 text-primary" />
                <div className="font-display text-2xl">{t.name}</div>
              </div>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-display text-5xl">{t.price}</span>
                <span className="text-sm text-muted-foreground">/ {t.sub}</span>
              </div>
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {t.features.map(([label, ok]) => (
                  <li key={label} className="flex items-start gap-2">
                    {ok ? (
                      <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                    ) : (
                      <X className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
                    )}
                    <span className={ok ? "" : "text-muted-foreground"}>{label}</span>
                  </li>
                ))}
              </ul>
              <Button asChild className="mt-8" variant={t.highlight ? "default" : "outline"} size="lg">
                <Link to="/auth" search={{ mode: "signup" }}>{t.cta}</Link>
              </Button>
            </div>
          ))}
        </div>

        <div className="panel mt-16 grid gap-8 rounded-xl p-10 text-left md:grid-cols-2 md:items-center">
          <div>
            <div className="text-xs uppercase tracking-[0.25em] text-primary">// For mechanics</div>
            <h2 className="mt-2 font-display text-4xl">Keep 80% of every sale.</h2>
            <p className="mt-3 text-muted-foreground">
              Upload tutorials free. Sell manuals at any price. We handle hosting, payment processing
              and DRM. You keep the relationship with your customers.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              ["80%", "Per manual sold"],
              ["$0", "Upload fees"],
              ["Net 15", "Payout terms"],
              ["1099", "We handle tax docs"],
            ].map(([k, v]) => (
              <div key={v} className="rounded-md border border-border bg-background p-5">
                <div className="font-display text-3xl text-primary">{k}</div>
                <div className="text-xs uppercase tracking-widest text-muted-foreground">{v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
      </div>
      </div>
      <SiteFooter />
    </div>
  );
}
