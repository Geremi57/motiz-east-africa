import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GroupImage } from "./group-image";
import { getMockGroup } from "@/lib/mock-groups";
import type { PreviewEvent } from "@/lib/group-experiences-preview";

export function GroupEventCard({ event, onOpen }: { event: PreviewEvent; onOpen?: (event: PreviewEvent) => void }) {
  const date = new Date(`${event.date}T12:00:00`);
  const group = getMockGroup(event.groupId);
  return <article className="group overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/60">
    <div className="relative aspect-[16/9] overflow-hidden">
      <GroupImage src={event.image} alt={event.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
      <div className="absolute left-4 top-4 bg-background/90 px-3 py-2 text-center"><div className="text-xs uppercase text-primary">{date.toLocaleDateString("en", { month: "short" })}</div><div className="font-display text-3xl leading-none">{date.getDate()}</div></div>
      <span className="absolute bottom-3 left-4 text-xs font-medium text-foreground">{event.type} · Illustrative event</span>
    </div>
    <div className="p-5">
      <h3 className="font-display text-2xl leading-tight">{event.title}</h3>
      <div className="mt-3 space-y-2 text-xs text-muted-foreground"><p className="flex items-center gap-2"><CalendarDays className="size-3.5 shrink-0" />{event.time}</p><p className="flex items-center gap-2"><MapPin className="size-3.5 shrink-0" />{event.location}</p></div>
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-t border-border pt-4">
        <span className="truncate text-xs text-muted-foreground">{group?.name}</span>
        {onOpen ? <Button variant="ghost" size="icon" aria-label={`View ${event.title}`} onClick={() => onOpen(event)}><ArrowUpRight /></Button> : <Button asChild variant="ghost" size="icon"><Link to="/groups/$groupId" params={{ groupId: String(event.groupId) }} aria-label={`Visit ${group?.name}`}><ArrowUpRight /></Link></Button>}
      </div>
    </div>
  </article>;
}