/** Isolated, illustrative chat/events fixtures. No production endpoints or live delivery. */
import { getMockGroup, getMockGroupMembers, type MockPerson } from "./mock-groups";
import { groupMedia } from "./group-media";

export type PreviewMessage = { id: string; sender: Pick<MockPerson, "firstName" | "lastName" | "avatar">; text: string; sentAt: string; replyTo?: string; image?: string; reactions: number };
export type PreviewEvent = { id: string; groupId: number; title: string; date: string; time: string; location: string; type: string; organizer: string; image: string; description: string; cancelled?: boolean };
export const PREVIEW_EVENTS: PreviewEvent[] = [
  { id: "lakeside", groupId: 901, title: "Lakeside cars & coffee", date: "2026-11-07", time: "08:00 EAT", location: "Dunga, Kisumu", type: "Car meet", organizer: "Brian Otieno", image: groupMedia.meet, description: "A slow Saturday morning by the lake. Bring your build, a friend and a good story. Park respectfully, keep the music low and leave the venue spotless." },
  { id: "jdm", groupId: 902, title: "Built in Japan. Driven here.", date: "2026-11-14", time: "10:00 EAT", location: "Nairobi · venue to be confirmed", type: "Showcase", organizer: "Dennis Kamau", image: groupMedia.build, description: "An afternoon of build walkarounds, swap stories and parts conversations. Static display only — no public-road racing or revving." },
  { id: "loita", groupId: 904, title: "The long way to Loita", date: "2026-11-21", time: "06:30 EAT", location: "Narok → Loita Hills", type: "Expedition", organizer: "Peter Mwangi", image: groupMedia.overland, description: "A two-day trail and camping weekend. Recovery equipment, working radios and a pre-trip vehicle check are essential. Final route subject to weather and local access permission." },
  { id: "classics", groupId: 905, title: "Old metal, new stories", date: "2026-11-22", time: "09:00 EAT", location: "Nairobi · venue to be confirmed", type: "Cars & coffee", organizer: "Ann Muthoni", image: groupMedia.classics, description: "Peugeots, Beetles, Mercedes and the people keeping them alive. Bring photographs of your restoration and share the lessons you learned." },
  { id: "nanyuki", groupId: 906, title: "Nanyuki, with the windows down", date: "2026-11-28", time: "06:30 EAT", location: "Thika Road → Nanyuki", type: "Weekend drive", organizer: "Grace Wanjiru", image: groupMedia.overland, description: "Meet for a convoy briefing, drive at the slowest car's pace, stop for breakfast and return by evening. Every roadworthy car is welcome. No overtaking within the convoy." },
  { id: "shoot", groupId: 907, title: "Golden-hour garage portraits", date: "2026-11-29", time: "16:30 EAT", location: "Nairobi · private shoot location", type: "Photography", organizer: "Faith Achieng", image: groupMedia.meet, description: "A small, static shoot for photographers and owners. Share editing approaches, explore natural light and ask permission before publishing portraits or number plates." },
  { id: "garage", groupId: 908, title: "Open garage: the project diaries", date: "2026-12-05", time: "10:00 EAT", location: "Nairobi · workshop to be confirmed", type: "Workshop", organizer: "Mark Gitau", image: groupMedia.build, description: "Show the work in progress, not just the finished car. Wiring diagrams, suspension choices and the little fixes that make a build work. A discussion session, not a certified training course." },
];

export function previewMessages(groupId: number): PreviewMessage[] {
  const members = getMockGroupMembers(groupId);
  const group = getMockGroup(groupId);
  if (!group || members.length < 3) return [];
  const topics: Record<string, string[]> = {
    offroad: ["Who’s bringing a compressor for the next trail? I’m sorting recovery gear this week.", "I have one and traction boards. Happy to share at the regroup point.", "Perfect. Let’s check the weather and access permissions before we confirm the route."],
    classics: ["Anyone have a recommendation for a careful upholstery fundi? Keeping the original pattern matters.", "Bring a photo of the old seats. I can share the contact who did my 504.", "That’s exactly the kind of knowledge we need to keep these cars on the road."],
    builds: ["Finally labelled the whole harness. Small victory, but a big one for this swap.", "Take photos before the loom goes back in. Future you will thank you!", "Learned that the hard way on my last build. Wiring notes are going in the project thread."],
    roadtrips: ["Full tank, tyre pressures and coolant checked. Who’s joining the next drive?", "Count me in. Is the convoy open to smaller cars too?", "Always. We keep the group together and drive at the slowest car’s pace."],
  };
  const text = topics[group.category] ?? ["What’s everyone bringing to the next meet? Would love to see a few new builds.", "I’ll bring mine. Still a work in progress, but that’s half the fun.", "All cars welcome. Come for the conversation, not just the photos."];
  return text.map((t, i) => ({ id: `seed-${groupId}-${i}`, sender: members[i], text: t, sentAt: `2026-10-10T${String(14 + i).padStart(2, "0")}:15:00+03:00`, reactions: i === 2 ? 3 : 1, ...(i === 2 ? { replyTo: `seed-${groupId}-1` } : {}) }));
}
