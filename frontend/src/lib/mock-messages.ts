/**
 * MOCK MESSAGES DATA — frontend-only preview layer.
 *
 * There is no messaging API yet. This module gives the inbox a realistic,
 * typed preview while keeping every interaction on the device. Replace this
 * module (and the preview provider) once real conversation endpoints ship.
 */

export type PreviewPerson = {
  id: string;
  firstName: string;
  lastName: string;
  role: string;
  location: string;
  avatar?: string;
  verified?: boolean;
};

export type PreviewMessage = {
  id: string;
  from: "me" | "them";
  text: string;
  sentAt: string;
  image?: string;
};

export type PreviewConversation = {
  id: string;
  person: PreviewPerson;
  messages: PreviewMessage[];
  unread: number;
};

const face = (seed: string) =>
  `https://i.pravatar.cc/160?u=motiz-messages-${encodeURIComponent(seed)}`;

const person = (
  id: string,
  firstName: string,
  lastName: string,
  role: string,
  location: string,
  verified = false,
): PreviewPerson => ({
  id,
  firstName,
  lastName,
  role,
  location,
  verified,
  avatar: face(id),
});

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * Seed times are generated when the preview is opened so the inbox always
 * looks current. This is called after mount, never during SSR.
 */
export function seedConversations(): PreviewConversation[] {
  const now = Date.now();
  const ago = (minutes: number) => new Date(now - minutes * 60_000).toISOString();

  return [
    {
      id: "brian-otieno",
      person: person("brian-otieno", "Brian", "Otieno", "Vehicle Owner", "Kisumu"),
      unread: 2,
      messages: [
        {
          id: "brian-otieno-1",
          from: "them",
          text: "Yo! You still running those 17s on the Fielder?",
          sentAt: ago(2 * DAY + 40),
        },
        {
          id: "brian-otieno-2",
          from: "me",
          text: "Yeah. Fronts are getting thin though — thinking of changing before the lakeside cruise.",
          sentAt: ago(2 * DAY + 32),
        },
        {
          id: "brian-otieno-3",
          from: "them",
          text: "Don't wait. I nearly ate the curb at Dunga last month 😅",
          sentAt: ago(DAY + 5 * HOUR),
        },
        {
          id: "brian-otieno-4",
          from: "them",
          text: "Sunday cruise still on? Mega Plaza, 4pm.",
          sentAt: ago(2 * HOUR + 10),
        },
        {
          id: "brian-otieno-5",
          from: "them",
          text: "Bring the camera if you're coming.",
          sentAt: ago(2 * HOUR),
        },
      ],
    },
    {
      id: "grace-wanjiru",
      person: person("grace-wanjiru", "Grace", "Wanjiru", "Photographer", "Nairobi"),
      unread: 0,
      messages: [
        {
          id: "grace-wanjiru-1",
          from: "them",
          text: "Golden hour on Ngong Road was unreal. Got the M3 and the blue WRX.",
          sentAt: ago(DAY + 8 * HOUR),
        },
        {
          id: "grace-wanjiru-2",
          from: "me",
          text: "Send the rollers when you can. The WRX one especially.",
          sentAt: ago(DAY + 7 * HOUR),
        },
        {
          id: "grace-wanjiru-3",
          from: "them",
          text: "Uploading tonight. Bring your car next time — the light is perfect around 5:30.",
          sentAt: ago(4 * HOUR),
        },
        {
          id: "grace-wanjiru-4",
          from: "me",
          text: "Deal. I'll wash it first 😂",
          sentAt: ago(35),
        },
      ],
    },
    {
      id: "dennis-kamau",
      person: person(
        "dennis-kamau",
        "Dennis",
        "Kamau",
        "Verified Mechanic",
        "Nairobi",
        true,
      ),
      unread: 1,
      messages: [
        {
          id: "dennis-kamau-1",
          from: "me",
          text: "Hey Dennis, the Prado 150 is due for service. You free Thursday?",
          sentAt: ago(9 * HOUR),
        },
        {
          id: "dennis-kamau-2",
          from: "them",
          text: "Thursday works. Bring it before 8 so I can check:\n• brakes\n• diff oil\n• front suspension",
          sentAt: ago(8 * HOUR + 30),
        },
        {
          id: "dennis-kamau-3",
          from: "them",
          text: "Also tell your brother the Hilux is ready for collection.",
          sentAt: ago(5 * HOUR),
        },
      ],
    },
    {
      id: "neema-mushi",
      person: person(
        "neema-mushi",
        "Neema",
        "Mushi",
        "Overlander",
        "Arusha",
      ),
      unread: 0,
      messages: [
        {
          id: "neema-mushi-1",
          from: "them",
          text: "Found a fabricator in Njiro who can build the roof rack. Good welds, fair price.",
          sentAt: ago(DAY + 3 * HOUR),
        },
        {
          id: "neema-mushi-2",
          from: "me",
          text: "Nice. Aluminium or steel?",
          sentAt: ago(DAY + 2 * HOUR + 20),
        },
        {
          id: "neema-mushi-3",
          from: "them",
          text: "Aluminium. Lighter for the long trips. Send him your tent dimensions.",
          sentAt: ago(DAY + 2 * HOUR),
        },
        {
          id: "neema-mushi-4",
          from: "me",
          text: "Will do. Thanks Neema.",
          sentAt: ago(DAY + HOUR),
        },
      ],
    },
    {
      id: "ivan-ssempa",
      person: person(
        "ivan-ssempa",
        "Ivan",
        "Ssempa",
        "Verified Mechanic",
        "Kampala",
        true,
      ),
      unread: 0,
      messages: [
        {
          id: "ivan-ssempa-1",
          from: "them",
          text: "Got a clean EJ205 intake manifold if you still need one.",
          sentAt: ago(2 * DAY + 6 * HOUR),
        },
        {
          id: "ivan-ssempa-2",
          from: "me",
          text: "How much?",
          sentAt: ago(2 * DAY + 5 * HOUR),
        },
        {
          id: "ivan-ssempa-3",
          from: "them",
          text: "180k UGX collected. I can send photos tomorrow.",
          sentAt: ago(2 * DAY + 4 * HOUR),
        },
        {
          id: "ivan-ssempa-4",
          from: "me",
          text: "Send them. If it's clean I'll take it.",
          sentAt: ago(2 * DAY),
        },
      ],
    },
    {
      id: "yusuf-ali",
      person: person("yusuf-ali", "Yusuf", "Ali", "Tyre Dealer", "Mombasa"),
      unread: 0,
      messages: [
        {
          id: "yusuf-ali-1",
          from: "them",
          text: "The BFG KO2s landed. 265/65/17 — three sets.",
          sentAt: ago(4 * DAY + 2 * HOUR),
        },
        {
          id: "yusuf-ali-2",
          from: "me",
          text: "Hold one set for me until Friday?",
          sentAt: ago(4 * DAY + HOUR),
        },
        {
          id: "yusuf-ali-3",
          from: "them",
          text: "Done. I'll put your name on them.",
          sentAt: ago(4 * DAY),
        },
        {
          id: "yusuf-ali-4",
          from: "me",
          text: "Asante, see you Friday.",
          sentAt: ago(3 * DAY + 20 * HOUR),
        },
      ],
    },
    {
      id: "sarah-nakato",
      person: person("sarah-nakato", "Sarah", "Nakato", "Events Organiser", "Kampala"),
      unread: 0,
      messages: [
        {
          id: "sarah-nakato-1",
          from: "them",
          text: "Cars & Coffee is back this Saturday at Acacia Mall. 9am.",
          sentAt: ago(6 * DAY + 3 * HOUR),
        },
        {
          id: "sarah-nakato-2",
          from: "me",
          text: "I'll be there. Any space for a couple of Subarus?",
          sentAt: ago(6 * DAY + 2 * HOUR),
        },
        {
          id: "sarah-nakato-3",
          from: "them",
          text: "Always. Tell them to come early — parking fills by 10.",
          sentAt: ago(6 * DAY + HOUR),
        },
        {
          id: "sarah-nakato-4",
          from: "me",
          text: "Noted. See you there.",
          sentAt: ago(5 * DAY + 22 * HOUR),
        },
      ],
    },
    {
      id: "kevin-ochieng",
      person: person(
        "kevin-ochieng",
        "Kevin",
        "Ochieng",
        "Verified Mechanic",
        "Kisumu",
        true,
      ),
      unread: 0,
      messages: [
        {
          id: "kevin-ochieng-1",
          from: "them",
          text: "That vibration sounds like a worn engine mount. Bring it by the shop.",
          sentAt: ago(9 * DAY + 4 * HOUR),
        },
        {
          id: "kevin-ochieng-2",
          from: "me",
          text: "I'll pass by Saturday morning.",
          sentAt: ago(9 * DAY + 3 * HOUR),
        },
      ],
    },
  ];
}

export function lastMessage(conversation: PreviewConversation): PreviewMessage | undefined {
  return conversation.messages[conversation.messages.length - 1];
}

export function sortedConversations(conversations: PreviewConversation[]): PreviewConversation[] {
  return [...conversations].sort((a, b) => {
    const aTime = lastMessage(a)?.sentAt ?? "";
    const bTime = lastMessage(b)?.sentAt ?? "";
    return new Date(bTime).getTime() - new Date(aTime).getTime();
  });
}

export function newMessageId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `preview-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
