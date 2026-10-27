import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { API_URL } from "@/lib/api";

type UserAvatarProps = {
  avatar?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  className?: string;
};

function resolveAvatarUrl(avatar?: string | null): string | undefined {
  if (!avatar?.trim()) return undefined;

  const path = avatar.trim();

  // Support absolute URLs.
  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  // Support root-relative backend paths.
  if (path.startsWith("/")) {
    return `${API_URL}${path}`;
  }

  // Support paths such as uploads/avatars/example.jpg.
  return `${API_URL}/${path.replace(/^\/+/, "")}`;
}

export function UserAvatar({
  avatar,
  firstName,
  lastName,
  className = "h-10 w-10",
}: UserAvatarProps) {
  const initials = `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}`
    .toUpperCase() || "?";

  return (
    <Avatar className={`shrink-0 ${className}`}>
      <AvatarImage
        src={resolveAvatarUrl(avatar)}
        alt={`${firstName ?? ""} ${lastName ?? ""}`.trim() || "User avatar"}
        className="object-cover"
      />

      <AvatarFallback>
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
