import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, ShieldCheck, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/dashboard/admin")({
  component: AdminPage,
});

const queue = [
  { name: "Lucas Bremer", shop: "Bremer Diesel", years: 18, country: "DE", docs: 3 },
  { name: "Priya Shah", shop: "Shah Auto Bombay", years: 9, country: "IN", docs: 2 },
  { name: "Carlos Mendes", shop: "Mendes Performance", years: 14, country: "BR", docs: 4 },
  { name: "Hannah O'Neil", shop: "O'Neil Sisters Garage", years: 7, country: "IE", docs: 3 },
];

const flags = [
  { item: "Video: 'Universal ECU hack'", reason: "Possibly unsafe procedure", reporter: "5 users" },
  { item: "Manual: 'OEM scan for $5'", reason: "Suspected pirated content", reporter: "Mechanic flag" },
  { item: "Review by 'JoeR'", reason: "Likely spam", reporter: "Auto-flag" },
];

function AdminPage() {
  return (
    <div className="space-y-10">
      <div>
        <div className="text-xs uppercase tracking-[0.25em] text-primary">// Moderation</div>
        <h1 className="mt-1 font-display text-4xl">Keep the bay clean.</h1>
      </div>

      <section className="panel rounded-lg">
        <div className="flex items-center justify-between border-b border-border p-5">
          <h2 className="flex items-center gap-2 font-display text-2xl">
            <ShieldCheck className="h-5 w-5 text-primary" /> Mechanic verifications
          </h2>
          <Badge className="bg-primary/15 text-primary hover:bg-primary/15">{queue.length} pending</Badge>
        </div>
        <div className="divide-y divide-border">
          {queue.map((q) => (
            <div key={q.name} className="flex flex-wrap items-center gap-4 p-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                {q.name[0]}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{q.name}</div>
                <div className="text-xs text-muted-foreground">{q.shop} · {q.country} · {q.years} yrs experience</div>
              </div>
              <Badge variant="outline">{q.docs} docs uploaded</Badge>
              <Button size="sm" variant="outline">Review</Button>
              <Button size="sm"><Check className="h-3 w-3" /> Approve</Button>
              <Button size="sm" variant="ghost"><X className="h-3 w-3" /></Button>
            </div>
          ))}
        </div>
      </section>

      <section className="panel rounded-lg">
        <div className="flex items-center justify-between border-b border-border p-5">
          <h2 className="flex items-center gap-2 font-display text-2xl">
            <AlertTriangle className="h-5 w-5 text-primary" /> Content flags
          </h2>
        </div>
        <div className="divide-y divide-border">
          {flags.map((f) => (
            <div key={f.item} className="flex flex-wrap items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <div className="font-medium">{f.item}</div>
                <div className="text-xs text-muted-foreground">{f.reason} · reported by {f.reporter}</div>
              </div>
              <Button size="sm" variant="outline">View</Button>
              <Button size="sm" variant="destructive">Remove</Button>
              <Button size="sm" variant="ghost">Dismiss</Button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
