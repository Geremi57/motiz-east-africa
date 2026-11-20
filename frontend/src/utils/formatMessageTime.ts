const clockFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
});

const weekdayShortFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
});

const weekdayLongFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
});

const dayMonthFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
});clearInterval

const dayMonthYearFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function parseDate(value: string): Date | null {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function daysAgo(date: Date, now: Date): number {
  return Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);
}

/** Small timestamp shown in the conversation list. */
export function formatConversationTime(value: string): string {
  const date = parseDate(value);
  if (!date) return "";

  const now = new Date();
  const age = daysAgo(date, now);

  if (age === 0) return clockFormatter.format(date);
  if (age === 1) return "Yesterday";
  if (age > 1 && age < 7) return weekdayShortFormatter.format(date);
  if (date.getFullYear() === now.getFullYear()) return dayMonthFormatter.format(date);

  return dayMonthYearFormatter.format(date);
}

/** Clock time shown beneath a message bubble. */
export function formatMessageClock(value: string): string {
  const date = parseDate(value);
  return date ? clockFormatter.format(date) : "";
}

/** Human day label used by the sticky-ish group dividers inside a thread. */
export function formatMessageDay(value: string): string {
  const date = parseDate(value);
  if (!date) return "";

  const now = new Date();
  const age = daysAgo(date, now);

  if (age === 0) return "Today";
  if (age === 1) return "Yesterday";
  if (age > 1 && age < 7) return weekdayLongFormatter.format(date);
  if (date.getFullYear() === now.getFullYear()) return dayMonthFormatter.format(date);

  return dayMonthYearFormatter.format(date);
}

export function messageDayKey(value: string): string {
  const date = parseDate(value);
  if (!date) return "unknown";

  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export type MessageDayGroup<T> = {
  key: string;
  label: string;
  dateTime: string;
  items: T[];
};

/** Group messages into readable day sections without losing their order. */
export function groupMessagesByDay<T extends { sentAt: string }>(messages: T[]): MessageDayGroup<T>[] {
  const groups: MessageDayGroup<T>[] = [];

  for (const message of messages) {
    const key = messageDayKey(message.sentAt);
    const current = groups[groups.length - 1];

    if (current?.key === key) {
      current.items.push(message);
      continue;
    }

    groups.push({
      key,
      label: formatMessageDay(message.sentAt),
      dateTime: message.sentAt,
      items: [message],
    });
  }

  return groups;
}
