import { z } from "zod";
import type { MockGroup, MockGroupMember, MockGroupPost } from "./mock-groups";

export type GroupPreview = { group: MockGroup; members: MockGroupMember[]; posts: MockGroupPost[]; requested?: boolean };
const key = (groupId: number, account: string) => `motiz:group-preview:v2:${account}:${groupId}`;
const snapshot = z.object({
  group: z.object({ id: z.number(), my_role: z.enum(["", "owner", "admin", "member"]), member_count: z.number().nonnegative(), post_count: z.number().nonnegative() }).passthrough(),
  members: z.array(z.object({ user_id: z.number(), firstName: z.string(), role: z.enum(["owner", "admin", "member"]) }).passthrough()),
  posts: z.array(z.object({ id: z.number(), group_id: z.number(), content: z.string(), comments: z.array(z.unknown()) }).passthrough()),
  requested: z.boolean().optional(),
});
export function readGroupPreview(groupId: number, account: string): GroupPreview | null {
  try {
    const raw = localStorage.getItem(key(groupId, account));
    if (!raw) return null;
    const result = snapshot.safeParse(JSON.parse(raw));
    return result.success && result.data.group.id === groupId ? result.data as unknown as GroupPreview : null;
  } catch { return null; }
}
export function saveGroupPreview(account: string, state: GroupPreview) {
  localStorage.setItem(key(state.group.id, account), JSON.stringify(state));
}
