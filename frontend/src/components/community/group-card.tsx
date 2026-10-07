import { Link } from "@tanstack/react-router";
import { Lock, MapPin, MessageCircle, Users } from "lucide-react";

import { GroupImage } from "./group-image";
import { Badge } from "@/components/ui/badge";
import {
  categoryLabel,
  compact,
  fallbackCover,
  uploadUrl,
  type Group,
} from "@/lib/group";

export function GroupCard({ group }: { group: Group }) {
  const cover = uploadUrl(group.cover) ?? fallbackCover(group.id);

  const avatar = uploadUrl(group.avatar);

  return (
    <article className="group overflow-hidden rounded-xl border border-border bg-card transition hover:border-primary/40">
      <Link to="/groups/$groupId" params={{ groupId: String(group.id) }}>
        <div className="relative aspect-[2.4/1] overflow-hidden bg-muted">
          <GroupImage
            src={cover}
            alt=""
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-background/10 to-transparent" />

          <div className="absolute bottom-3 left-3">
            <Badge className="bg-background/70 text-foreground backdrop-blur-sm">
              {categoryLabel(group.category)}
            </Badge>
          </div>

          {group.visibility === "private" && (
            <div className="absolute right-3 top-3 rounded-full bg-background/70 p-2 text-foreground backdrop-blur-sm">
              <Lock className="h-4 w-4" />
            </div>
          )}
        </div>
      </Link>

      <div className="p-4">
        <div className="flex gap-3">
          <div className="-mt-10 relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border-4 border-card bg-muted">
            {avatar ? (
              <GroupImage
                src={avatar}
                alt={group.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-primary/10 text-lg font-bold text-primary">
                {group.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <Link
              to="/groups/$groupId"
              params={{ groupId: String(group.id) }}
              className="block font-graffiti text-lg leading-snug transition hover:text-primary"
            >
              {group.name}
            </Link>

            {group.location && (
              <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                <span className="truncate">{group.location}</span>
              </div>
            )}
          </div>
        </div>

        <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-relaxed text-muted-foreground">
          {group.description || "A MotiZ automotive community."}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" />
              {compact(group.member_count)}
            </span>

            <span className="flex items-center gap-1.5">
              <MessageCircle className="h-3.5 w-3.5" />
              {compact(group.post_count)}
            </span>
          </div>

          {group.my_role && (
            <span className="capitalize text-primary">
              {group.my_role}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
