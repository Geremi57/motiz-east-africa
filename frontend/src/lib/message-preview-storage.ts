import { z } from "zod";
import type { PreviewConversation } from "./mock-messages";

const STORAGE_VERSION = 1;

const personSchema = z
  .object({
    id: z.string().min(1),
    firstName: z.string(),
    lastName: z.string(),
    role: z.string(),
    location: z.string(),
    avatar: z.string().optional(),
    verified: z.boolean().optional(),
  })
  .passthrough();

const messageSchema = z
  .object({
    id: z.string().min(1),
    from: z.enum(["me", "them"]),
    text: z.string(),
    sentAt: z.string(),
    image: z.string().optional(),
  })
  .passthrough();

const conversationSchema = z
  .object({
    id: z.string().min(1),
    person: personSchema,
    messages: z.array(messageSchema),
    unread: z.number().int().nonnegative(),
  })
  .passthrough();

const snapshotSchema = z
  .object({
    version: z.literal(STORAGE_VERSION),
    conversations: z.array(conversationSchema),
  })
  .passthrough();

const storageKey = (account: string) => `motiz:messages-preview:v${STORAGE_VERSION}:${account}`;

export function readMessagePreview(account: string): PreviewConversation[] | null {
  const raw = localStorage.getItem(storageKey(account));
  if (!raw) return null;

  const parsed = snapshotSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) return null;

  const seen = new Set<string>();
  const conversations = parsed.data.conversations.filter((conversation) => {
    if (seen.has(conversation.id)) return false;
    seen.add(conversation.id);
    return true;
  });

  return conversations as PreviewConversation[];
}

export function saveMessagePreview(account: string, conversations: PreviewConversation[]) {
  localStorage.setItem(
    storageKey(account),
    JSON.stringify({ version: STORAGE_VERSION, conversations }),
  );
}

export function clearMessagePreview(account: string) {
  localStorage.removeItem(storageKey(account));
}
