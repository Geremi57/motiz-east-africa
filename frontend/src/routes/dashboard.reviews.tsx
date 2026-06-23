import { createFileRoute } from "@tanstack/react-router";
import { Star, Reply } from "lucide-react";
import { Button } from "@/components/ui/button";
import { reviews } from "@/lib/mock-data";

export const Route = createFileRoute("/dashboard/reviews")({
  component: ReviewsPage,
});

function ReviewsPage() {
  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs uppercase tracking-[0.25em] text-primary">// Reputation</div>
        <h1 className="mt-1 font-display text-4xl">Reviews</h1>
        <p className="text-muted-foreground">Reply to customers, flag spam, share your best ones.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["4.9★", "Average rating"],
          ["312", "Total reviews"],
          ["96%", "5-star ratio"],
          ["4", "Awaiting reply"],
        ].map(([k, v]) => (
          <div key={v} className="panel rounded-lg p-5">
            <div className="font-display text-3xl">{k}</div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">{v}</div>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {[...reviews, ...reviews].map((r, i) => (
          <div key={i} className="panel rounded-lg p-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                    {r.author[0]}
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{r.author}</div>
                    <div className="text-xs text-muted-foreground">{r.role} · {r.date}</div>
                  </div>
                </div>
              </div>
              <div className="flex text-primary">
                {Array.from({ length: r.rating }).map((_, j) => (
                  <Star key={j} className="h-4 w-4 fill-current" />
                ))}
              </div>
            </div>
            <p className="mt-3 text-sm">"{r.body}"</p>
            <div className="mt-3 flex justify-end gap-2">
              <Button size="sm" variant="ghost">Flag</Button>
              <Button size="sm" variant="outline"><Reply className="h-3 w-3" /> Reply</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
