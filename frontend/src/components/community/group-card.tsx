import { Link } from "@tanstack/react-router";
import { Lock, MapPin, Users } from "lucide-react";
import { type Group, categoryLabel, compact, fallbackCover, uploadUrl } from "@/lib/groups";
import { formatRelativeTime } from "@/utils/formatTime";

export function GroupCard({ group }: { group: Group }) {
  const cover = uploadUrl(group.cover) ?? fallbackCover(group.id);
  return (
    <Link
      to="/groups/$groupId"
      params={{ groupId: String(group.id) }}
      className="group panel block overflow-hidden rounded-xl transition hover:-translate-y-0.5 hover:border-primary/40"
    >
      <div className="relative aspect-[16/7] overflow-hidden">
        <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
        <span className="absolute left-3 top-3 rounded-md bg-background/80 px-2 py-0.5 text-[11px] uppercase tracking-[0.18em] text-primary backdrop-blur">
          {categoryLabel(group.category)}
        </span>
        {group.my_role && (
          <span className="absolute right-3 top-3 rounded-md bg-primary px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-primary-foreground">
            {group.my_role === "member" ? "Joined" : group.my_role}
          </span>
        )}
      </div>
      <div className="relative -mt-8 px-4 pb-4">
        <div className="flex items-end gap-3">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 border-background bg-secondary">
            {group.avatar ? (
              <img src={uploadUrl(group.avatar)} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-display text-2xl text-primary">
                {group.name[0]?.toUpperCase()}
              </div>
            )}
          </div>
          <h3 className="min-w-0 flex-1 truncate pb-1 font-display text-2xl leading-none">{group.name}</h3>
        </div>
        {group.description && (
          <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{group.description}</p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{compact(group.member_count)} members</span>
          {group.location && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{group.location}</span>}
          {group.visibility === "private" && <span className="flex items-center gap-1"><Lock className="h-3.5 w-3.5" />Private</span>}
          <span className="ml-auto">
            {group.last_post_at ? `Active ${formatRelativeTime(group.last_post_at)}` : "Quiet so far"}
          </span>
        </div>
      </div>
    </Link>
  );
}
