import { API_URL } from "@/lib/api";
import { groupMedia } from "@/lib/group-media";

export type GroupOwner = { id: number; firstName: string; lastName: string; avatar: string | null; role: string };

export type Group = {
  id: number;
  name: string;
  description: string;
  category: string;
  location: string;
  avatar: string | null;
  cover: string | null;
  owner_id: number;
  visibility: "public" | "private";
  created_at: string;
  member_count: number;
  post_count: number;
  last_post_at: string | null;
  owner: GroupOwner;
  my_role: "" | "owner" | "admin" | "member";
};

export type GroupMember = {
  user_id: number;
  firstName: string;
  lastName: string;
  avatar: string | null;
  user_role: string;
  role: "owner" | "admin" | "member";
  joined_at: string;
};

export const GROUP_CATEGORIES: { value: string; label: string; blurb: string }[] = [
  { value: "scene", label: "City Scenes", blurb: "Your local crew, meets & spots" },
  { value: "marque", label: "Brands & Models", blurb: "Subaru, Prado, Golf, Hilux…" },
  { value: "offroad", label: "4x4 & Overland", blurb: "Mud, murram & long trails" },
  { value: "motorsport", label: "Motorsport", blurb: "Rally, track days, drag" },
  { value: "classics", label: "Classics", blurb: "Old metal, kept alive" },
  { value: "builds", label: "Builds", blurb: "Projects, swaps & restorations" },
  { value: "photography", label: "Photography", blurb: "Rollers, stills & edits" },
  { value: "roadtrips", label: "Road Trips", blurb: "Convoys across the region" },
];

export const categoryLabel = (v: string) => GROUP_CATEGORIES.find((c) => c.value === v)?.label ?? v;

export const uploadUrl = (p?: string | null) => (p ? (/^(https?:\/\/|\/)/.test(p) ? p : `${API_URL}/uploads/${p}`) : undefined);

/** Fallback cover so a group without one still looks intentional. */
export const fallbackCover = (seed: number | string) => groupMedia.meet;

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { credentials: "include", ...init });
  if (!res.ok) {
    const msg = (await res.text().catch(() => "")).trim();
    throw new Error(msg || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));
