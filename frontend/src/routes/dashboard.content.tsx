import { createFileRoute } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Eye, MoreVertical, Star, Video, FileText } from "lucide-react";
import { tutorials, manuals } from "@/lib/mock-data";

export const Route = createFileRoute("/dashboard/content")({
  component: ContentPage,
});

function ContentPage() {
  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs uppercase tracking-[0.25em] text-primary">// Library</div>
        <h1 className="mt-1 font-display text-4xl">Your content</h1>
        <p className="text-muted-foreground">Edit, unlist, or replace anything you've uploaded.</p>
      </div>

      <section className="panel rounded-lg">
        <div className="flex items-center justify-between border-b border-border p-5">
          <h2 className="flex items-center gap-2 font-display text-2xl">
            <Video className="h-5 w-5 text-primary" /> Tutorials
          </h2>
          <span className="text-sm text-muted-foreground">{tutorials.length} published</span>
        </div>
        <div className="divide-y divide-border">
          {tutorials.map((t) => (
            <div key={t.id} className="flex items-center gap-4 p-4">
              <img src={t.thumbnail} alt="" className="h-14 w-24 rounded object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{t.difficulty}</Badge>
                  {t.premium && <Badge className="bg-primary text-primary-foreground">PRO</Badge>}
                </div>
                <div className="mt-1 truncate font-medium">{t.title}</div>
                <div className="text-xs text-muted-foreground">{t.vehicle}</div>
              </div>
              <div className="hidden gap-6 text-xs sm:flex">
                <Stat icon={Eye} value={t.views.toLocaleString()} />
                <Stat icon={Star} value={`${t.rating} (${t.reviews})`} />
              </div>
              <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
            </div>
          ))}
        </div>
      </section>

      <section className="panel rounded-lg">
        <div className="flex items-center justify-between border-b border-border p-5">
          <h2 className="flex items-center gap-2 font-display text-2xl">
            <FileText className="h-5 w-5 text-primary" /> Manuals
          </h2>
          <span className="text-sm text-muted-foreground">{manuals.length} for sale</span>
        </div>
        <div className="divide-y divide-border">
          {manuals.map((m) => (
            <div key={m.id} className="flex items-center gap-4 p-4">
              <img src={m.cover} alt="" className="h-16 w-12 rounded object-cover" />
              <div className="min-w-0 flex-1">
                <Badge variant="outline">{m.category}</Badge>
                <div className="mt-1 truncate font-medium">{m.title}</div>
                <div className="text-xs text-muted-foreground">{m.pages} pages · {m.year}</div>
              </div>
              <div className="text-right">
                <div className="font-display text-2xl text-primary">${m.price}</div>
                <div className="text-xs text-muted-foreground">{m.downloads.toLocaleString()} sold</div>
              </div>
              <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ icon: Icon, value }: { icon: typeof Eye; value: string }) {
  return (
    <div className="flex items-center gap-1 text-muted-foreground">
      <Icon className="h-3 w-3" /> {value}
    </div>
  );
}
