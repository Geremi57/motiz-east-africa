import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { DollarSign, Download, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/dashboard/earnings")({
  component: EarningsPage,
});

const txs = [
  { date: "Jun 18", item: "BMW N54 Tuning Bible", buyer: "p***@mail.com", gross: 59, payout: 47.2 },
  { date: "Jun 17", item: "Pro subscription share", buyer: "auto-payout", gross: 19, payout: 4.8 },
  { date: "Jun 17", item: "Honda Civic Service Manual", buyer: "j***@gmail.com", gross: 39, payout: 31.2 },
  { date: "Jun 16", item: "Pro subscription share", buyer: "auto-payout", gross: 19, payout: 4.8 },
  { date: "Jun 15", item: "Toyota Camry Wiring Diagrams", buyer: "m***@ya.ru", gross: 19, payout: 15.2 },
  { date: "Jun 14", item: "BMW N54 Tuning Bible", buyer: "k***@proton.me", gross: 59, payout: 47.2 },
];

export function EarningsPage() {
  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs uppercase tracking-[0.25em] text-primary">// Payouts</div>
        <h1 className="mt-1 font-display text-4xl">Earnings</h1>
        <p className="text-muted-foreground">You keep 80% of every sale. Payouts every 15 days.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="panel rounded-lg p-6">
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Pending payout</div>
          <div className="mt-2 font-display text-5xl text-primary">$1,284</div>
          <div className="mt-1 text-xs text-muted-foreground">Next: Jun 30</div>
          <Button className="mt-4 w-full"><Download className="h-4 w-4" /> Request early payout</Button>
        </div>
        <div className="panel rounded-lg p-6">
          <div className="text-xs uppercase tracking-widest text-muted-foreground">This month</div>
          <div className="mt-2 font-display text-5xl">$3,420</div>
          <div className="mt-1 flex items-center gap-1 text-xs text-primary">
            <TrendingUp className="h-3 w-3" /> +24% vs last month
          </div>
        </div>
        <div className="panel rounded-lg p-6">
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Lifetime</div>
          <div className="mt-2 font-display text-5xl">$41.2K</div>
          <div className="mt-1 text-xs text-muted-foreground">Since Mar 2024</div>
        </div>
      </div>

      <section className="panel rounded-lg">
        <div className="flex items-center justify-between border-b border-border p-5">
          <h2 className="font-display text-2xl">Recent transactions</h2>
          <DollarSign className="h-5 w-5 text-primary" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/40 text-xs uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-left font-medium">Date</th>
                <th className="px-5 py-3 text-left font-medium">Item</th>
                <th className="px-5 py-3 text-left font-medium">Buyer</th>
                <th className="px-5 py-3 text-right font-medium">Gross</th>
                <th className="px-5 py-3 text-right font-medium">Your share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {txs.map((t, i) => (
                <tr key={i}>
                  <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{t.date}</td>
                  <td className="px-5 py-3">{t.item}</td>
                  <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{t.buyer}</td>
                  <td className="px-5 py-3 text-right">${t.gross.toFixed(2)}</td>
                  <td className="px-5 py-3 text-right font-semibold text-primary">${t.payout.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
