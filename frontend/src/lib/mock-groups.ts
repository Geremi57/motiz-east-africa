/**
 * MOCK GROUPS DATA — frontend-only preview layer.
 *
 * Used while the real Groups API isn't available, so the Groups experience
 * can be previewed end to end. Demo activity is saved separately on-device. Remove this file
 * (and the `isMockGroupId` / `mockGroups*` call sites) once the API ships.
 */
import type { Group, GroupMember } from "@/lib/groups";
import { groupPhoto } from "@/lib/group-media";

export type MockPerson = {
  id: number;
  firstName: string;
  lastName: string;
  avatar: string;
  location: string;
  role: string; // platform role label
};

export type MockGroupComment = {
  id: number;
  user: MockPerson;
  content: string;
  created_at: string;
  likes: number;
  replies: MockGroupComment[];
};

export type MockGroupPost = {
  id: number;
  group_id: number;
  user: MockPerson;
  content: string;
  tag?: string;
  images: string[];
  created_at: string;
  likes: number;
  pinned?: boolean;
  comments: MockGroupComment[];
};

export type MockGroupMember = GroupMember & { location: string };

export type MockGroup = Group & {
  is_mock: true;
  tagline: string;
  rules: { title: string; body: string }[];
};

// ---------- helpers ----------
const MOCK_ID_BASE = 900;
export const isMockGroupId = (id: number | string) => {
  const n = Number(id);
  return n > MOCK_ID_BASE && n <= MOCK_ID_BASE + 50;
};

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
const H = 60;
const D = 24 * H;
const photo = (tags: string, lock: number, _w = 1200, _h = 750) => groupPhoto(tags, lock);
const face = (seed: string) => `https://i.pravatar.cc/160?u=motiz-${seed}`;

// ---------- people ----------
const P = (id: number, firstName: string, lastName: string, location: string, role = "Driver"): MockPerson => ({
  id,
  firstName,
  lastName,
  location,
  role,
  avatar: face(`${firstName}${lastName}`),
});

const people = {
  otieno: P(5001, "Brian", "Otieno", "Kisumu", "Vehicle Owner"),
  achieng: P(5002, "Faith", "Achieng", "Kisumu"),
  ochieng: P(5003, "Kevin", "Ochieng", "Kisumu", "Verified Mechanic"),
  wanjiru: P(5004, "Grace", "Wanjiru", "Nairobi"),
  kamau: P(5005, "Dennis", "Kamau", "Nairobi", "Verified Mechanic"),
  mwangi: P(5006, "Peter", "Mwangi", "Nakuru"),
  njoroge: P(5007, "Samuel", "Njoroge", "Thika", "Auto Parts Seller"),
  hassan: P(5008, "Abdi", "Hassan", "Mombasa"),
  mutua: P(5009, "James", "Mutua", "Machakos"),
  wekesa: P(5010, "Collins", "Wekesa", "Eldoret"),
  nakato: P(5011, "Sarah", "Nakato", "Kampala"),
  ssempa: P(5012, "Ivan", "Ssempa", "Kampala", "Verified Mechanic"),
  mushi: P(5013, "Neema", "Mushi", "Arusha"),
  juma: P(5014, "Rashid", "Juma", "Dar es Salaam"),
  uwase: P(5015, "Aline", "Uwase", "Kigali"),
  kiprop: P(5016, "Victor", "Kiprop", "Eldoret"),
  odhiambo: P(5017, "Tom", "Odhiambo", "Kisumu"),
  atieno: P(5018, "Mercy", "Atieno", "Kisumu"),
  karanja: P(5019, "Joseph", "Karanja", "Nairobi", "Dealership"),
  chebet: P(5020, "Linet", "Chebet", "Kericho"),
  omondi: P(5021, "Eric", "Omondi", "Homa Bay"),
  muthoni: P(5022, "Ann", "Muthoni", "Nyeri"),
  ali: P(5023, "Yusuf", "Ali", "Mombasa"),
  gitau: P(5024, "Mark", "Gitau", "Nairobi", "Verified Mechanic"),
};
const everyone = Object.values(people);

// ---------- rules ----------
const BASE_RULES = [
  { title: "Respect every member", body: "Disagree about cars all you want — never about people. No insults, tribalism or personal attacks." },
  { title: "Zero harassment", body: "No unwanted DMs, doxxing or posting people's number plates to shame them." },
  { title: "Keep it automotive", body: "Cars, bikes, parts, roads and the people around them. Politics and forwarded chain messages go elsewhere." },
  { title: "No spam", body: "Selling parts is fine in the weekly marketplace thread. Repeated ads and link-dropping get removed." },
  { title: "No dangerous driving", body: "No street racing videos on public roads, no stunts in traffic. Take it to the track." },
  { title: "Respect local laws", body: "Insurance, inspection and NTSA rules apply. Don't ask how to dodge them." },
];

// ---------- groups ----------
type Seed = Omit<MockGroup, "is_mock" | "owner_id" | "rules" | "owner"> & { owner: MockPerson; extraRules?: { title: string; body: string }[] };

const seeds: Seed[] = [
  {
    id: 901, name: "Kisumu Car Scene", tagline: "Lakeside meets, Sunday cruises, Kisumu pride.",
    description: "The home of Kisumu's car culture. Friday night meets at the Mega Plaza parking, Sunday cruises along the lakefront to Dunga, and everything in between — spotting, builds, honest mechanic recommendations and road updates from around Nyanza.",
    category: "scene", location: "Kisumu, Kenya",
    avatar: photo("car,night", 11, 300, 300), cover: photo("car,meet,night", 101),
    visibility: "public", created_at: ago(640 * D), member_count: 4820, post_count: 1312, last_post_at: ago(14),
    owner: people.otieno, my_role: "member",
    extraRules: [{ title: "Meet etiquette", body: "No burnouts or revving at meet spots. One bad night gets the whole scene kicked out of a venue." }],
  },
  {
    id: 902, name: "JDM East Africa", tagline: "Imports, swaps and the right kind of boost.",
    description: "Subaru, Toyota, Nissan, Honda, Mitsubishi — if it came off a boat from Japan, it belongs here. Import advice, build threads, parts sourcing across Kenya, Uganda and Tanzania, and plenty of arguments about EJ vs FA.",
    category: "marque", location: "East Africa",
    avatar: photo("subaru", 12, 300, 300), cover: photo("subaru,wrx", 102),
    visibility: "public", created_at: ago(900 * D), member_count: 12400, post_count: 5230, last_post_at: ago(6),
    owner: people.kamau, my_role: "admin",
  },
  {
    id: 903, name: "BMW Owners Kenya", tagline: "Ultimate driving machines. Realistic maintenance budgets.",
    description: "For owners and future owners of BMWs in Kenya — E90s to G-series, X5s to the odd M car. Diagnostic help, trusted specialists, parts pricing and the occasional reminder to check your cooling system.",
    category: "marque", location: "Kenya",
    avatar: photo("bmw", 13, 300, 300), cover: photo("bmw,car", 103),
    visibility: "public", created_at: ago(420 * D), member_count: 3150, post_count: 842, last_post_at: ago(3 * H),
    owner: people.karanja, my_role: "",
  },
  {
    id: 904, name: "4x4 & Overland EA", tagline: "Mud, murram and the long way round.",
    description: "Overlanders, off-roaders and weekend trail crews across East Africa. Route reports from the Rift Valley to the Serengeti, recovery gear, rooftop tents, vehicle prep and convoy planning. Prados, Land Cruisers, Hiluxes, Defenders and anything with low range.",
    category: "offroad", location: "East Africa",
    avatar: photo("landcruiser", 14, 300, 300), cover: photo("offroad,4x4", 104),
    visibility: "public", created_at: ago(780 * D), member_count: 6930, post_count: 2105, last_post_at: ago(48),
    owner: people.mwangi, my_role: "",
    extraRules: [{ title: "Tread lightly", body: "Stay on established tracks in parks and conservancies. Leave every campsite cleaner than you found it." }],
  },
  {
    id: 905, name: "Classic Cars Kenya", tagline: "Old metal, kept alive.",
    description: "Peugeot 504s, Mercedes W123s, Beetles, Land Rover Series and the rare Datsun 1600 still out there. Restoration help, parts hunting, history and the annual Concours d'Elegance crew.",
    category: "classics", location: "Kenya",
    avatar: photo("classic,car", 15, 300, 300), cover: photo("classic,car,vintage", 105),
    visibility: "public", created_at: ago(1500 * D), member_count: 860, post_count: 390, last_post_at: ago(2 * D),
    owner: people.muthoni, my_role: "",
  },
  {
    id: 906, name: "Weekend Drives EA", tagline: "Convoys across the region.",
    description: "We plan the drives. You bring a full tank. Monthly convoys to Naivasha, Nanyuki, Diani, Amboseli and beyond — mixed cars, all levels, good company and better roadside nyama choma.",
    category: "roadtrips", location: "Kenya / East Africa",
    avatar: photo("road,trip", 16, 300, 300), cover: photo("road,mountains,car", 106),
    visibility: "public", created_at: ago(300 * D), member_count: 2240, post_count: 610, last_post_at: ago(5 * H),
    owner: people.wanjiru, my_role: "owner",
  },
  {
    id: 907, name: "Car Photography Kenya", tagline: "Rollers, stills & edits.",
    description: "Photographers and the people who love being photographed with their cars. Shoot spots, golden-hour plans, rolling shot technique, editing critiques and collabs with local builds. Invite only — share your portfolio to request access.",
    category: "photography", location: "Kenya",
    avatar: photo("car,photography", 17, 300, 300), cover: photo("car,sunset", 107),
    visibility: "private", created_at: ago(210 * D), member_count: 540, post_count: 288, last_post_at: ago(9 * H),
    owner: people.achieng, my_role: "",
  },
  {
    id: 908, name: "Builds & Garage Projects", tagline: "Projects, swaps & restorations.",
    description: "Every build starts as a mess in someone's garage. Post your progress, ask for help on swaps, suspension, wiring and interiors, and share the before & after when it's done. Finished cars welcome — unfinished ones even more.",
    category: "builds", location: "Kenya",
    avatar: photo("garage,engine", 18, 300, 300), cover: photo("garage,car,project", 108),
    visibility: "public", created_at: ago(520 * D), member_count: 3710, post_count: 1480, last_post_at: ago(70),
    owner: people.gitau, my_role: "",
  },
];

const toOwner = (p: MockPerson) => ({ id: p.id, firstName: p.firstName, lastName: p.lastName, avatar: p.avatar, role: p.role });

export const MOCK_GROUPS: MockGroup[] = seeds.map(({ owner, extraRules, ...g }) => ({
  ...g,
  is_mock: true,
  owner_id: owner.id,
  owner: toOwner(owner),
  rules: [...BASE_RULES, ...(extraRules ?? [])],
}));

// ---------- comments ----------
let cid = 1;
const C = (user: MockPerson, content: string, minutesAgo: number, likes = 0, replies: MockGroupComment[] = []): MockGroupComment => ({
  id: cid++, user, content, created_at: ago(minutesAgo), likes, replies,
});

// ---------- posts ----------
let pid = 1;
const post = (
  group_id: number, user: MockPerson, content: string, minutesAgo: number, likes: number,
  opts: { tag?: string; images?: string[]; pinned?: boolean; comments?: MockGroupComment[] } = {},
): MockGroupPost => ({
  id: 70000 + pid++, group_id, user, content, created_at: ago(minutesAgo), likes,
  tag: opts.tag, images: opts.images ?? [], pinned: opts.pinned, comments: opts.comments ?? [],
});

const { otieno, achieng, ochieng, wanjiru, kamau, mwangi, njoroge, hassan, mutua, wekesa, nakato, ssempa, mushi, juma, uwase, kiprop, odhiambo, atieno, karanja, chebet, omondi, muthoni, ali, gitau } = people;

export const MOCK_GROUP_POSTS: MockGroupPost[] = [
  // Kisumu Car Scene
  post(901, otieno, "📍 FRIDAY MEET — Mega Plaza parking, 7:30pm. Bring the clean cars and the project cars. Security has asked: no revving, no burnouts, we leave by 11. Let's keep this spot.", 3 * H, 214, {
    tag: "Meet", pinned: true, images: [photo("car,meet", 201)],
    comments: [
      C(achieng, "Coming through with the Fielder, finally fixed the suspension knock 😂", 2 * H, 12, [
        C(otieno, "About time! Park it next to the Mark X crew", 110, 4),
      ]),
      C(odhiambo, "Will the Kakamega guys make it this time?", 100, 3, [
        C(wekesa, "Leaving Eldoret at 4pm, 3 cars. Save us space", 80, 9),
        C(otieno, "Sorted, front row", 70, 2),
      ]),
      C(atieno, "Photographers welcome? I'll bring the drone if allowed", 60, 6),
    ],
  }),
  post(901, achieng, "Spotted this clean Evo IX at Lwang'ni beach this afternoon. Whose is it?! Never seen it in Kisumu before 👀", 14, 96, {
    tag: "Spotting", images: [photo("mitsubishi,evo", 202)],
    comments: [C(omondi, "That's Jaramogi's cousin from Nairobi, here for the week", 9, 7)],
  }),
  post(901, odhiambo, "Honest question: who's the most reliable mechanic for a Mazda Axela in Kisumu? Mine has a whining sound from the gearbox in 2nd and 3rd. Not trying to get robbed at Kondele 🙏", 6 * H, 41, {
    tag: "Question",
    comments: [
      C(ochieng, "Bring it to the garage on Obote Road, I'll take a look Saturday morning. Sounds like a bearing but let's confirm first.", 5 * H, 18, [
        C(odhiambo, "Done. What time do you open?", 4 * H, 1),
        C(ochieng, "8am. Call when you're at Kibuye.", 4 * H, 2),
      ]),
      C(atieno, "Kevin fixed my Vitz last year, fair pricing. Recommend.", 3 * H, 5),
    ],
  }),
  post(901, wekesa, "Road update: Kisumu–Kakamega road has fresh potholes after Ahero junction after last night's rain. Big one near Kombewa turnoff, already ate someone's rim this morning. Go slow.", 20 * H, 133, {
    tag: "Road report",
    comments: [C(chebet, "Thank you! Was about to drive there in the Golf with low-profile tyres 😬", 18 * H, 4)],
  }),
  post(901, atieno, "Sunday lakefront cruise from last week. 27 cars, zero drama, best turnout yet 🧡", 4 * D, 388, {
    tag: "Photos", images: [photo("car,lake", 203), photo("cars,parking", 204), photo("car,sunset", 205)],
    comments: [C(otieno, "This is what the scene is about. Thank you all!", 4 * D - 60, 22)],
  }),

  // JDM East Africa
  post(902, kamau, "Build update: STI swap on the 2009 Impreza hatch is officially running. EJ257, 6-speed, R180 rear. Took 4 months and one very patient wife. Dyno next week.", 6, 742, {
    tag: "Build", images: [photo("subaru,engine", 211), photo("subaru,impreza", 212)],
    comments: [
      C(ssempa, "Clean work boss. Which ECU are you running?", 4, 14, [C(kamau, "Link G4X. Tuner in Industrial Area, will share once it's mapped", 3, 9)]),
      C(nakato, "We need a Kampala version of this build 😂", 2, 5),
    ],
  }),
  post(902, juma, "Anyone imported recently via Dar port? Clearing quoted me 18 days for a 2015 Harrier. Is that normal now or am I being played?", 9 * H, 58, {
    tag: "Import",
    comments: [
      C(mushi, "12–20 days is normal this year. Use a clearing agent with TRA online access, it speeds up.", 8 * H, 11),
      C(njoroge, "Mombasa is faster right now if you're going to Kenya anyway", 7 * H, 6),
    ],
  }),
  post(902, njoroge, "Got genuine Nissan VQ35 timing chain kits in stock in Thika. Also have 2 used Rays wheels 17\" if anyone is building something. DM.", 2 * D, 33, { tag: "Parts" }),
  post(902, ssempa, "Customer brought in a Mark X with a 4GR rattling on cold start. VVT-i gear again. This is the 5th one this month — if you own one, listen to your car in the morning.", 3 * D, 205, {
    tag: "Tip",
    comments: [C(hassan, "Mine does this for 2 seconds then stops. Should I worry?", 3 * D - 120, 2, [C(ssempa, "Yes. It only gets worse. Do it before the chain stretches.", 3 * D - 100, 12)])],
  }),

  // BMW Owners Kenya
  post(903, karanja, "PSA for E90/F30 owners: check your coolant expansion tank. Three customers this week with cracked tanks and one cooked engine. KSh 6,000 part vs KSh 300,000 engine.", 3 * H, 188, { tag: "Tip", pinned: true }),
  post(903, wanjiru, "Finally picked her up — 2014 X3 xDrive20d. Any trusted specialist in Westlands for first service?", 26 * H, 97, {
    tag: "New ride", images: [photo("bmw,x3", 221)],
    comments: [C(gitau, "Bring it to Mombasa Road, I'll do a full inspection + oil service", 24 * H, 8)],
  }),

  // 4x4 & Overland EA
  post(904, mwangi, "Trip report: Loita Hills via Narok, 3 days, 6 vehicles. River crossing after Morijo was waist-deep — we winched two cars. Prado 150 with 33s handled it all. Full route below.", 48, 512, {
    tag: "Trip report", images: [photo("landcruiser,river", 231), photo("offroad,camp", 232), photo("4x4,mud", 233)],
    comments: [
      C(mushi, "That crossing looks rough! What winch are you running?", 40, 8, [C(mwangi, "Warn Zeon 10. Synthetic rope. Never going back to steel.", 35, 15)]),
      C(kiprop, "Adding this to the December plan. Is the road passable in a stock Hilux?", 20, 3, [C(mwangi, "Dry season yes. Rainy season bring a friend and a winch.", 15, 6)]),
    ],
  }),
  post(904, mushi, "My Hilux camping setup after 2 years of tweaking — rooftop tent, 40L fridge on dual battery, drawer system I built myself. Ask me anything.", 2 * D, 403, {
    tag: "Setup", images: [photo("hilux,camping", 234), photo("rooftop,tent", 235)],
  }),
  post(904, kiprop, "Recovery gear checklist before your first trail: snatch strap (not a tow strap!), 2 soft shackles, traction boards, shovel, tyre deflator, compressor, gloves. Don't be the guy who needs rescuing without a strap.", 5 * D, 276, { tag: "Tip" }),

  // Classic Cars Kenya
  post(905, muthoni, "After 3 years: dad's 1978 Peugeot 504 is back on the road. Original engine rebuilt, new upholstery from a fundi in Gikomba. He cried. I cried.", 2 * D, 621, {
    tag: "Restoration", images: [photo("peugeot,classic", 241), photo("vintage,car,interior", 242)],
    comments: [C(karanja, "This is what this group is for. Beautiful.", 2 * D - 60, 14), C(hassan, "Mombasa has a W123 waiting for the same love", 2 * D - 30, 6)],
  }),
  post(905, hassan, "Looking for W123 rear tail light lens (left). Any leads in Mombasa or Nairobi?", 6 * D, 18, { tag: "Parts wanted" }),

  // Weekend Drives EA
  post(906, wanjiru, "🚗 NEXT CONVOY: Nairobi → Nanyuki, Saturday 14th. Meet at Total Thika Road 6:30am, breakfast at Trout Tree, back by evening. 40 slots, comment to join.", 5 * H, 289, {
    tag: "Convoy", pinned: true, images: [photo("road,kenya", 251)],
    comments: [
      C(muthoni, "In! Bringing my sister too", 4 * H, 3),
      C(mutua, "Can a Vitz keep up? 😂", 3 * H, 8, [C(wanjiru, "Every car welcome, we drive at the slowest car's pace", 3 * H, 12)]),
      C(ali, "Doing Diani next month?", 2 * H, 2),
    ],
  }),
  post(906, mutua, "Last month's Amboseli drive was unreal. Kilimanjaro came out at 6am just for us.", 9 * D, 534, {
    tag: "Photos", images: [photo("kilimanjaro,road", 252), photo("convoy,cars", 253)],
  }),

  // Car Photography Kenya (private)
  post(907, achieng, "Rolling shot tips: 1/40s shutter, car at 40km/h, shoot from the passenger window of a car going the same speed. Pan smoothly. Expect 1 keeper in 30.", 9 * H, 147, { tag: "Technique", images: [photo("car,motion", 261)] }),

  // Builds & Garage Projects
  post(908, gitau, "Week 12 on the 1JZ swap into a Corolla AE100. Engine's in, gearbox mounts fabricated, wiring is... a lot. Before vs now 👇", 70, 466, {
    tag: "Swap", images: [photo("engine,swap", 271), photo("garage,car", 272), photo("engine,bay", 273)],
    comments: [
      C(kamau, "Wiring is always the boss level. Using the stock harness?", 60, 10, [C(gitau, "Modified 1JZ harness + standalone fuse box. Labelled everything this time.", 50, 7)]),
      C(nakato, "Following this one closely", 30, 2),
    ],
  }),
  post(908, uwase, "Interior refresh on the Golf Mk6: new Alcantara headliner and re-trimmed steering wheel. All done in Kigali for less than I expected.", 3 * D, 219, { tag: "Interior", images: [photo("car,interior", 274)] }),
  post(908, omondi, "Lowered the Probox on coilovers. Yes, a Probox. No regrets.", 6 * D, 702, {
    tag: "Suspension", images: [photo("lowered,car", 275)],
    comments: [C(otieno, "Kisumu's finest Probox 😂🔥", 6 * D - 30, 31), C(gitau, "Respect. Check your alignment after a week.", 6 * D - 20, 9)],
  }),
];

// ---------- members ----------
function membersFor(g: MockGroup): MockGroupMember[] {
  const owner = everyone.find((p) => p.id === g.owner_id);
  if (!owner) return [];
  const rest = everyone.filter((p) => p.id !== owner.id);
  // rotate so each group has a different-looking member list
  const shift = g.id % rest.length;
  const ordered = [...rest.slice(shift), ...rest.slice(0, shift)];
  const toMember = (p: MockPerson, role: GroupMember["role"], i: number): MockGroupMember => ({
    user_id: p.id, firstName: p.firstName, lastName: p.lastName, avatar: p.avatar, user_role: p.role,
    role, joined_at: ago(Math.max(1, (g.id * 7 + i * 13) % 400) * D), location: p.location,
  });
  return [toMember(owner, "owner", 0), ...ordered.map((p, i) => toMember(p, i < 2 ? "admin" : "member", i + 1))];
}

// ---------- API-shaped accessors ----------
export function mockGroupsList(opts: { q?: string; category?: string; mine?: boolean }): Group[] {
  const q = opts.q?.trim().toLowerCase() ?? "";
  return MOCK_GROUPS.filter((g) =>
    (!opts.category || g.category === opts.category) &&
    (!opts.mine || g.my_role) &&
    (!q || `${g.name} ${g.location} ${g.description}`.toLowerCase().includes(q)),
  );
}
export const getMockGroup = (id: number | string) => MOCK_GROUPS.find((g) => g.id === Number(id));
export const getMockGroupPosts = (id: number | string) =>
  MOCK_GROUP_POSTS.filter((p) => p.group_id === Number(id)).sort(
    (a, b) => Number(!!b.pinned) - Number(!!a.pinned) || +new Date(b.created_at) - +new Date(a.created_at),
  );
export const getMockGroupMembers = (id: number | string) => {
  const g = getMockGroup(id);
  return g ? membersFor(g) : [];
};
