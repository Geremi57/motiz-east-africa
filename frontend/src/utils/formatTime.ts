export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();

  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) {
    return "just now";
  }

  const rtf = new Intl.RelativeTimeFormat("en", {
    numeric: "always",
    style: "long",
  });

 

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return rtf.format(-minutes, "minute");
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return rtf.format(-hours, "hour");
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return rtf.format(-days, "day");
  }

  const weeks = Math.floor(days / 7);

  if (weeks < 4) {
    return rtf.format(-weeks, "week");
  }

  const months = Math.floor(days / 30);

  if (months < 12) {
    return rtf.format(-months, "month");
  }

  const years = Math.floor(days / 365);

  if (years < 2) {
    return rtf.format(-years, "year");
  }

  // Very old posts → actual date
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}