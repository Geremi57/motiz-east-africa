import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Mail,
  MessageCircle,
  MoreHorizontal,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { UserAvatar } from "@/components/community/user-avatar";
import { GroupImage } from "@/components/community/group-image";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import type { PreviewConversation, PreviewMessage } from "@/lib/mock-messages";
import { formatMessageClock, groupMessagesByDay } from "@/utils/formatMessageTime";
import { cn } from "@/lib/utils";
import { useMessagesPreview } from "./messages-context";
import { MessageComposer } from "./message-composer";

export function ConversationView({ conversationId }: { conversationId: string }) {
  const {
    conversations,
    ready,
    markRead,
    markUnread,
    resetPreview,
  } = useMessagesPreview();
  const [lightbox, setLightbox] = useState<string>();

  const conversation = conversations.find((item) => item.id === conversationId);

  useEffect(() => {
    if (ready) markRead(conversationId);
  }, [ready, conversationId, markRead]);

  if (!ready) return <ConversationSkeleton />;

  if (!conversation) {
    return (
      <div className="flex h-full min-h-0 flex-1 flex-col items-center justify-center px-6 py-12 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-xl border border-border bg-secondary/50 text-primary">
          <MessageCircle className="h-6 w-6" />
        </span>
        <h2 className="mt-4 font-display text-3xl">Conversation not found</h2>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          This preview thread isn't saved on this device. Head back to the inbox and
          pick another conversation.
        </p>
        <Button asChild className="mt-5">
          <Link to="/messages">Back to messages</Link>
        </Button>
      </div>
    );
  }

  function handleReset() {
    if (!window.confirm("Reset all preview conversations and locally saved messages?")) return;
    resetPreview();
    toast.success("Preview inbox reset");
  }

  function handleMarkUnread() {
    markUnread(conversation!.id);
    toast("Marked as unread");
  }

  const person = conversation.person;
  const lastMessageId = conversation.messages[conversation.messages.length - 1]?.id;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <header className="flex shrink-0 items-center gap-2.5 border-b border-border bg-card/95 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
        <Link
          to="/messages"
          aria-label="Back to conversations"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>

        <UserAvatar
          avatar={person.avatar}
          firstName={person.firstName}
          lastName={person.lastName}
          className="h-11 w-11 text-sm font-semibold"
        />

        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-1.5">
            <h2 className="truncate text-base font-semibold sm:text-lg">
              {person.firstName} {person.lastName}
            </h2>
            {person.verified && (
              <BadgeCheck
                className="h-4 w-4 shrink-0 text-primary"
                aria-label="Verified mechanic"
              />
            )}
          </div>
          <p className="truncate font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground sm:text-[10px]">
            {person.role}
            {person.location ? ` · ${person.location}` : ""}
          </p>
        </div>

        <span
          title="Illustrative conversation saved on this device"
          className="hidden shrink-0 rounded border border-primary/30 bg-primary/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-primary sm:inline-flex"
        >
          Preview
        </span>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-11 w-11 shrink-0"
              aria-label="Conversation options"
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={handleMarkUnread}>
              <Mail className="mr-2 h-4 w-4" /> Mark as unread
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleReset}>
              <RotateCcw className="mr-2 h-4 w-4" /> Reset preview
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <MessageHistory
        conversation={conversation}
        lastMessageId={lastMessageId}
        onOpenImage={setLightbox}
      />

      <MessageComposer conversationId={conversation.id} />

      <Dialog
        open={Boolean(lightbox)}
        onOpenChange={(open) => {
          if (!open) setLightbox(undefined);
        }}
      >
        <DialogContent className="max-w-3xl border-border bg-card p-2 sm:p-3">
          <DialogTitle className="sr-only">Attached image</DialogTitle>
          <DialogDescription className="sr-only">
            Image shared in this preview conversation.
          </DialogDescription>
          {lightbox && (
            <img
              src={lightbox}
              alt="Attached conversation image"
              className="max-h-[80dvh] w-full rounded-md object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function MessageHistory({
  conversation,
  lastMessageId,
  onOpenImage,
}: {
  conversation: PreviewConversation;
  lastMessageId?: string;
  onOpenImage: (src: string) => void;
}) {
  const historyRef = useRef<HTMLDivElement>(null);
  const grouped = groupMessagesByDay(conversation.messages);

  useEffect(() => {
    const element = historyRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [conversation.id, conversation.messages.length]);

  return (
    <div
      ref={historyRef}
      role="log"
      aria-label={`Conversation with ${conversation.person.firstName} ${conversation.person.lastName}`}
      aria-live="polite"
      aria-relevant="additions"
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-background/30 px-3 py-4 sm:px-5 sm:py-6"
    >
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <UserAvatar
            avatar={conversation.person.avatar}
            firstName={conversation.person.firstName}
            lastName={conversation.person.lastName}
            className="h-14 w-14 text-base font-semibold"
          />
          <p className="mt-3 text-sm font-semibold">
            {conversation.person.firstName} {conversation.person.lastName}
          </p>
          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
            {conversation.person.role}
            {conversation.person.location ? ` · ${conversation.person.location}` : ""}
          </p>
          <p className="mt-2 max-w-xs text-xs text-muted-foreground">
            This is an illustrative conversation. Messages you add stay on this device.
          </p>
        </div>

        {grouped.map((group) => (
          <section key={group.key} aria-label={group.label} className="mb-5 last:mb-0">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px flex-1 bg-border/60" />
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                {group.label}
              </span>
              <span className="h-px flex-1 bg-border/60" />
            </div>

            <div className="space-y-2.5">
              {group.items.map((message, index) => {
                const previous = group.items[index - 1];
                const showAvatar =
                  message.from === "them" &&
                  (!previous ||
                    previous.from !== "them" ||
                    new Date(message.sentAt).getTime() - new Date(previous.sentAt).getTime() >
                      5 * 60_000);

                return (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    person={conversation.person}
                    showAvatar={showAvatar}
                    isLast={message.id === lastMessageId}
                    onOpenImage={onOpenImage}
                  />
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function MessageBubble({
  message,
  person,
  showAvatar,
  isLast,
  onOpenImage,
}: {
  message: PreviewMessage;
  person: PreviewConversation["person"];
  showAvatar: boolean;
  isLast: boolean;
  onOpenImage: (src: string) => void;
}) {
  const mine = message.from === "me";

  return (
    <div className={cn("flex items-end gap-2.5", mine ? "justify-end" : "justify-start")}>
      {!mine && (
        <div className="w-8 shrink-0">
          {showAvatar && (
            <UserAvatar
              avatar={person.avatar}
              firstName={person.firstName}
              lastName={person.lastName}
              className="h-8 w-8 text-[11px] font-semibold"
            />
          )}
        </div>
      )}

      <div className={cn("min-w-0", mine ? "max-w-[85%] sm:max-w-[72%]" : "max-w-[85%] sm:max-w-[72%]")}>
        <div
          className={cn(
            "overflow-hidden rounded-xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm",
            mine
              ? "rounded-br-sm bg-primary text-primary-foreground"
              : "rounded-bl-sm border border-border/80 bg-secondary/70 text-foreground",
          )}
        >
          {message.image && (
            <button
              type="button"
              onClick={() => onOpenImage(message.image!)}
              className={cn(
                "mb-2 block w-full overflow-hidden rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                !message.text && "mb-0",
              )}
              aria-label="Open attached image"
            >
              <GroupImage
                src={message.image}
                alt="Attached conversation image"
                className="max-h-64 w-full object-cover"
              />
            </button>
          )}

          {message.text && (
            <p className="whitespace-pre-wrap break-words">{message.text}</p>
          )}
        </div>

        <div
          className={cn(
            "mt-1 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground",
            mine ? "justify-end" : "justify-start",
          )}
        >
          <time dateTime={message.sentAt}>{formatMessageClock(message.sentAt)}</time>
          {mine && isLast && (
            <span
              className="inline-flex items-center"
              title="Saved on this device"
              aria-label="Saved on this device"
            >
              <Check className="h-3 w-3 text-primary" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function ConversationSkeleton() {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col" aria-hidden="true">
      <div className="flex shrink-0 items-center gap-3 border-b border-border p-3 sm:p-4">
        <Skeleton className="h-11 w-11 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-2.5 w-28" />
        </div>
      </div>
      <div className="flex-1 space-y-5 overflow-hidden bg-background/30 p-5">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-2 py-4">
          <Skeleton className="h-14 w-14 rounded-full" />
          <Skeleton className="h-3 w-32" />
        </div>
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className={cn("flex", index % 2 ? "justify-end" : "justify-start")}>
            <Skeleton
              className={cn("h-14 rounded-xl", index % 2 ? "w-56" : "w-64")}
            />
          </div>
        ))}
      </div>
      <div className="shrink-0 border-t border-border p-3 sm:p-4">
        <Skeleton className="h-11 w-full" />
      </div>
    </div>
  );
}
