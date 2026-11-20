import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BadgeCheck, ImageIcon, RotateCcw, Search, SearchX, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/community/user-avatar";
import { lastMessage, type PreviewConversation } from "@/lib/mock-messages";
import { formatConversationTime } from "@/utils/formatMessageTime";
import { cn } from "@/lib/utils";
import { useMessagesPreview } from "./messages-context";

export function ConversationList({ activeId }: { activeId?: string }) {
  const {
    conversations,
    ready,
    storageError,
    clearStorageError,
    resetPreview,
  } = useMessagesPreview();
  const [query, setQuery] = useState("");

  const unreadTotal = useMemo(
    () => conversations.reduce((total, conversation) => total + conversation.unread, 0),
    [conversations],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return conversations;

    return conversations.filter((conversation) => {
      const latest = lastMessage(conversation);
      return `${conversation.person.firstName} ${conversation.person.lastName} ${conversation.person.role} ${conversation.person.location} ${latest?.text ?? ""}`
        .toLowerCase()
        .includes(needle);
    });
  }, [conversations, query]);

  function handleReset() {
    if (!window.confirm("Reset all preview conversations and locally saved messages?")) return;
    resetPreview();
    setQuery("");
    toast.success("Preview inbox reset");
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-card/90">
      <header className="shrink-0 border-b border-border/80 px-4 pb-3 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-primary">
              // Direct lines
            </p>
            <h1 className="mt-1 font-display text-3xl leading-none tracking-wide sm:text-4xl">
              Messages
            </h1>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {ready
                ? `${conversations.length} ${conversations.length === 1 ? "conversation" : "conversations"}${unreadTotal ? ` · ${unreadTotal} unread` : ""}`
                : "Loading your garage line…"}
            </p>
          </div>

          <span
            title="Illustrative conversations saved on this device"
            className="mt-0.5 inline-flex shrink-0 items-center rounded border border-primary/30 bg-primary/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-primary"
          >
            Preview
          </span>
        </div>

        <form
          role="search"
          className="relative mt-3"
          onSubmit={(event) => event.preventDefault()}
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search people, cities or messages…"
            aria-label="Search conversations"
            className="h-11 border-border/80 bg-background/60 pl-9 pr-10 text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear conversation search"
              className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>

        <p className="sr-only" aria-live="polite">
          {filtered.length} conversations match your search
        </p>
      </header>

      {storageError && (
        <div
          role="alert"
          className="mx-3 mt-3 flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          <span className="min-w-0 flex-1">{storageError}</span>
          <button
            type="button"
            onClick={clearStorageError}
            aria-label="Dismiss storage warning"
            className="mt-0.5 shrink-0 rounded p-0.5 transition-colors hover:bg-destructive/15"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
        {!ready ? (
          <ConversationListSkeleton />
        ) : filtered.length === 0 ? (
          <div className="flex h-full min-h-64 flex-col items-center justify-center px-6 py-10 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-xl border border-border bg-secondary/50 text-primary">
              <SearchX className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-display text-2xl">No conversations found</h2>
            <p className="mt-2 max-w-xs text-sm text-muted-foreground">
              {query
                ? `Nothing matches “${query.trim()}”. Try a name, city or phrase.`
                : "Your preview inbox is empty. Start fresh and conversations will appear here."}
            </p>
            {query ? (
              <Button variant="outline" size="sm" className="mt-4" onClick={() => setQuery("")}>
                Clear search
              </Button>
            ) : (
              <Button variant="outline" size="sm" className="mt-4" onClick={handleReset}>
                <RotateCcw className="h-4 w-4" /> Restore preview inbox
              </Button>
            )}
          </div>
        ) : (
          <ul className="space-y-0.5">
            {filtered.map((conversation) => (
              <li key={conversation.id}>
                <ConversationRow
                  conversation={conversation}
                  active={activeId === conversation.id}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      <footer className="shrink-0 border-t border-border/80 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-[9px] uppercase leading-relaxed tracking-[0.16em] text-muted-foreground">
            Preview · saved on this device
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
      </footer>
    </div>
  );
}

function ConversationRow({
  conversation,
  active,
}: {
  conversation: PreviewConversation;
  active: boolean;
}) {
  const latest = lastMessage(conversation);
  const unread = conversation.unread > 0;
  const preview = latest
    ? latest.image && !latest.text
      ? "Photo"
      : latest.text.replace(/\s+/g, " ").trim()
    : "No messages yet";

  return (
    <Link
      to="/messages/$conversationId"
      params={{ conversationId: conversation.id }}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex min-h-[76px] items-center gap-3 rounded-lg px-3 py-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
        active ? "bg-primary/10" : "hover:bg-secondary/50",
      )}
    >
      {active && (
        <span className="absolute inset-y-3 left-0 w-0.5 rounded-full bg-primary" aria-hidden="true" />
      )}

      <UserAvatar
        avatar={conversation.person.avatar}
        firstName={conversation.person.firstName}
        lastName={conversation.person.lastName}
        className={cn(
          "h-11 w-11 text-sm font-semibold",
          active && "ring-2 ring-primary/40 ring-offset-2 ring-offset-card",
        )}
      />

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span
            className={cn(
              "flex min-w-0 items-center gap-1 truncate text-sm",
              unread ? "font-semibold text-foreground" : "font-medium text-foreground/90",
            )}
          >
            <span className="truncate">
              {conversation.person.firstName} {conversation.person.lastName}
            </span>
            {conversation.person.verified && (
              <BadgeCheck
                className="h-3.5 w-3.5 shrink-0 text-primary"
                aria-label="Verified mechanic"
              />
            )}
          </span>
          <time
            dateTime={latest?.sentAt}
            className={cn(
              "ml-auto shrink-0 font-mono text-[9px] uppercase tracking-wider",
              unread ? "text-primary" : "text-muted-foreground",
            )}
          >
            {latest ? formatConversationTime(latest.sentAt) : ""}
          </time>
        </div>

        <div className="mt-0.5 flex items-center gap-2">
          <p
            className={cn(
              "flex min-w-0 flex-1 items-center gap-1 truncate text-xs",
              unread ? "text-foreground/75" : "text-muted-foreground",
            )}
          >
            {latest?.image && <ImageIcon className="h-3 w-3 shrink-0" aria-hidden="true" />}
            {latest?.from === "me" && !latest.image && (
              <span className="shrink-0 text-muted-foreground">You:</span>
            )}
            <span className="truncate">{preview}</span>
          </p>

          {unread && (
            <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-primary px-1.5 font-mono text-[10px] font-semibold leading-none text-primary-foreground">
              {conversation.unread > 9 ? "9+" : conversation.unread}
              <span className="sr-only"> unread messages</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

function ConversationListSkeleton() {
  return (
    <div className="space-y-1" aria-hidden="true">
      {Array.from({ length: 7 }).map((_, index) => (
        <div key={index} className="flex min-h-[76px] items-center gap-3 px-3 py-3">
          <Skeleton className="h-11 w-11 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center justify-between gap-4">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-2.5 w-9" />
            </div>
            <Skeleton className="h-3 w-[75%]" />
          </div>
        </div>
      ))}
    </div>
  );
}
