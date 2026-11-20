import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/lib/auth";
import {
  newMessageId,
  seedConversations,
  sortedConversations,
  type PreviewConversation,
  type PreviewMessage,
} from "@/lib/mock-messages";
import { readMessagePreview, saveMessagePreview } from "@/lib/message-preview-storage";

type SendMessageInput = {
  text: string;
  image?: string;
};

type MessagesPreviewContextValue = {
  conversations: PreviewConversation[];
  ready: boolean;
  storageError: string;
  clearStorageError: () => void;
  markRead: (conversationId: string) => void;
  markUnread: (conversationId: string) => void;
  sendMessage: (conversationId: string, input: SendMessageInput) => boolean;
  resetPreview: () => void;
};

const MessagesPreviewContext = createContext<MessagesPreviewContextValue | null>(null);

export function MessagesPreviewProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const account = user ? String(user.id) : "visitor";

  const [conversations, setConversations] = useState<PreviewConversation[]>([]);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  const listRef = useRef<PreviewConversation[]>([]);

  useEffect(() => {
    if (authLoading) return;

    setReady(false);
    setStorageError("");

    let next: PreviewConversation[];

    try {
      next = readMessagePreview(account) ?? seedConversations();
    } catch {
      next = seedConversations();
      setStorageError(
        "Preview messages couldn't be loaded. Showing the demo inbox instead.",
      );
    }

    const sorted = sortedConversations(next);
    listRef.current = sorted;
    setConversations(sorted);
    setReady(true);
  }, [account, authLoading]);

  const commit = useCallback(
    (updater: (current: PreviewConversation[]) => PreviewConversation[]) => {
      const next = sortedConversations(updater(listRef.current));
      listRef.current = next;
      setConversations(next);

      try {
        saveMessagePreview(account, next);
        setStorageError("");
      } catch {
        setStorageError(
          "Preview changes couldn't be saved on this device. Your storage may be full.",
        );
      }
    },
    [account],
  );

  const markRead = useCallback(
    (conversationId: string) => {
      const current = listRef.current.find((conversation) => conversation.id === conversationId);
      if (!current || current.unread === 0) return;

      commit((list) =>
        list.map((conversation) =>
          conversation.id === conversationId ? { ...conversation, unread: 0 } : conversation,
        ),
      );
    },
    [commit],
  );

  const markUnread = useCallback(
    (conversationId: string) => {
      commit((list) =>
        list.map((conversation) =>
          conversation.id === conversationId
            ? { ...conversation, unread: Math.max(1, conversation.unread) }
            : conversation,
        ),
      );
    },
    [commit],
  );

  const sendMessage = useCallback(
    (conversationId: string, input: SendMessageInput) => {
      const text = input.text.trim();
      if (!text && !input.image) return false;
      if (!listRef.current.some((conversation) => conversation.id === conversationId)) {
        return false;
      }

      const message: PreviewMessage = {
        id: newMessageId(),
        from: "me",
        text,
        sentAt: new Date().toISOString(),
        ...(input.image ? { image: input.image } : {}),
      };

      commit((list) =>
        list.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                unread: 0,
                messages: [...conversation.messages, message],
              }
            : conversation,
        ),
      );

      return true;
    },
    [commit],
  );

  const resetPreview = useCallback(() => {
    commit(() => seedConversations());
  }, [commit]);

  const clearStorageError = useCallback(() => setStorageError(""), []);

  const value = useMemo<MessagesPreviewContextValue>(
    () => ({
      conversations,
      ready,
      storageError,
      clearStorageError,
      markRead,
      markUnread,
      sendMessage,
      resetPreview,
    }),
    [
      conversations,
      ready,
      storageError,
      clearStorageError,
      markRead,
      markUnread,
      sendMessage,
      resetPreview,
    ],
  );

  return (
    <MessagesPreviewContext.Provider value={value}>
      {children}
    </MessagesPreviewContext.Provider>
  );
}

export function useMessagesPreview() {
  const context = useContext(MessagesPreviewContext);
  if (!context) {
    throw new Error("useMessagesPreview must be used inside MessagesPreviewProvider");
  }
  return context;
}
