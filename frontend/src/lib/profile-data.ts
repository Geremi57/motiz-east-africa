// Mock profile data. Shapes are backend-ready: swap the lookup for an API call.

export type AccountType =
  | "driver"
  | "mechanic"
  | "business"
  | "sponsor"
  | "creator"
  | "dealer";

export interface ProfileStats {
  followers: number;
  following: number;
  posts: number;
  videos: number;
  reputation: number;
  reviews: number;
}

export interface ProfileComment {
  id: string;
  author: string;
  avatar: string;
  time: string;
  text: string;
  image?: string;
  likes: number;
  replies?: ProfileComment[];
}

export interface ProfilePost {
  id: string;
  time: string;
  text: string;
  images?: string[];
  gif?: string;
  video?: string;
  likes: number;
  shares: number;
  comments: ProfileComment[];
  sponsored?: boolean;
}

export interface ProfileVideo {
  id: string;
  title: string;
  thumbnail: string;
  duration: string;
  views: number;
  rating?: number;
  reviewCount?: number;
  likes: number;
  comments: number;
  kind: "Tutorial" | "Short" | "Community" | "Ad";
  isSponsored?: boolean;
  contentType?: string;
}

export interface ProfileReview {
  id: string;
  author: string;
  avatar: string;
  rating: number;
  body: string;
  date: string;
  tutorialTitle?: string;
  response?: string;
}

export interface ProfileAd {
  id: string;
  title: string;
  body: string;
  image: string;
  cta: string;
  impressions: number;
  clicks: number;
}

export interface ProfileAbout {
  biography: string;
  certifications: string[];
  experience: string;
  garage?: string;
  services: string[];
  hours: { day: string; time: string }[];
  phone?: string;
  email?: string;
  address?: string;
  specializations: string[];
  brands: string[];
  languages: string[];
}

export interface Profile {
  username: string;
  displayName: string;
  accountType: AccountType;
  roleLabel: string;
  verified: boolean;
  avatar: string;
  cover: string;
  bio: string;
  location: string;
  shopName?: string;
  memberSince: string;
  website?: string;
  socials: { label: string; url: string }[];
  stats: ProfileStats;
  posts: ProfilePost[];
  videos: ProfileVideo[];
  reviews: ProfileReview[];
  ads: ProfileAd[];
  about: ProfileAbout;
}

export const avatarUrl = (seed: string) =>
  `https://i.pravatar.cc/240?u=${encodeURIComponent(seed)}`;
export const photoUrl = (id: string, w = 900) =>
  `https://picsum.photos/seed/motiz-${id}/${w}/${Math.round(w * 0.66)}`;

const marcus: Profile = {
  username: "marcusreed",
  displayName: "Marcus Reed",
  accountType: "mechanic",
  roleLabel: "Verified Mechanic",
  verified: true,
  avatar: avatarUrl("marcus"),
  cover: photoUrl("1486006920555-c77dcf18193c", 1600),
  bio: "Master technician, 14 years in the bay. Diagnostics, drivetrain and everything the dealer says is 'not repairable'. Teaching one tutorial at a time.",
  location: "Nairobi, Kenya",
  shopName: "Reed Auto Works",
  memberSince: "March 2021",
  website: "reedautoworks.co.ke",
  socials: [
    { label: "YouTube", url: "#" },
    { label: "Instagram", url: "#" },
  ],
  stats: {
    followers: 24800,
    following: 312,
    posts: 184,
    videos: 62,
    reputation: 9840,
    reviews: 428,
  },
  posts: [
    {
      id: "pp1",
      time: "3 hours ago",
      text: "P0420 on a 2015 Civic is almost never the cat itself. Check the downstream sensor wiring first — this harness had a chafe against the heat shield. 20 minutes, no $900 part.",
      images: [photoUrl("1632823471565-1ecdf5c6da77"), photoUrl("1597007030739-6d2e7172ee6c")],
      likes: 842,
      shares: 61,
      comments: [
        {
          id: "c1",
          author: "Elena Vasquez",
          avatar: avatarUrl("elena"),
          time: "2 hr",
          text: "Saved me last week on a CR-V. Same chafe point.",
          likes: 42,
          replies: [
            {
              id: "c1r1",
              author: "Marcus Reed",
              avatar: avatarUrl("marcus"),
              time: "1 hr",
              text: "It's a design flaw at this point. Loom it before you hand the keys back.",
              likes: 18,
              replies: [
                {
                  id: "c1r1r1",
                  author: "Tony Gitau",
                  avatar: avatarUrl("tony"),
                  time: "44 min",
                  text: "Adding split loom to my standard job list, thanks both.",
                  likes: 6,
                },
              ],
            },
          ],
        },
        {
          id: "c2",
          author: "Sarah Kimani",
          avatar: avatarUrl("sarah"),
          time: "1 hr",
          text: "This is why I drive 40km to your shop.",
          likes: 27,
        },
      ],
    },
    {
      id: "pp2",
      time: "2 days ago",
      text: "New tutorial is live: Subaru head gasket — how to confirm the failure BEFORE you pull the engine. Block tester, compression, and the cooling system tells.",
      video: photoUrl("1605618826115-fb9e775cf795"),
      likes: 1290,
      shares: 204,
      comments: [
        {
          id: "c3",
          author: "Dimitri Kovac",
          avatar: avatarUrl("dimitri"),
          time: "1 d",
          text: "The block tester segment should be mandatory viewing.",
          likes: 55,
        },
      ],
    },
    {
      id: "pp3",
      time: "1 week ago",
      text: "Bay upgrade complete. Two-post lift, proper lighting, and a scan tool that doesn't take five minutes to boot.",
      images: [photoUrl("1542362567-b07e54358753")],
      likes: 604,
      shares: 22,
      comments: [],
    },
  ],
  videos: [
    {
      id: "v1",
      title: "Diagnosing P0420 on a 2015 Honda Civic",
      thumbnail: photoUrl("1486006920555-c77dcf18193c", 600),
      duration: "12:43",
      views: 48210,
      likes: 3120,
      comments: 312,
      kind: "Tutorial",
    },
    {
      id: "v2",
      title: "Subaru head gasket — diagnose before teardown",
      thumbnail: photoUrl("1605618826115-fb9e775cf795", 600),
      duration: "27:48",
      views: 39501,
      likes: 2450,
      comments: 245,
      kind: "Tutorial",
    },
    {
      id: "v3",
      title: "60-second torque wrench check",
      thumbnail: photoUrl("1599256871679-1e9b0ba8b794", 600),
      duration: "0:58",
      views: 121400,
      likes: 9800,
      comments: 410,
      kind: "Short",
    },
    {
      id: "v4",
      title: "Shop tour — Reed Auto Works",
      thumbnail: photoUrl("1632823471565-1ecdf5c6da77", 600),
      duration: "6:12",
      views: 18220,
      likes: 1120,
      comments: 96,
      kind: "Community",
    },
    {
      id: "v5",
      title: "Cold start diagnostics in the rain",
      thumbnail: photoUrl("1597007030739-6d2e7172ee6c", 600),
      duration: "9:04",
      views: 24310,
      likes: 1640,
      comments: 132,
      kind: "Tutorial",
    },
    {
      id: "v6",
      title: "Why your brake pads are eating rotors",
      thumbnail: photoUrl("1583121274602-3e2820c69888", 600),
      duration: "14:20",
      views: 33900,
      likes: 2210,
      comments: 178,
      kind: "Tutorial",
    },
  ],
  reviews: [
    {
      id: "rv1",
      author: "James Wanjiru",
      avatar: avatarUrl("james"),
      rating: 5,
      body: "Walked me through the P0420 fix step by step over a call, then finished the job same day. Saved me KSh 60,000 versus the dealer quote.",
      date: "2 days ago",
      response: "Appreciate you, James. Keep an eye on that heat shield next service.",
    },
    {
      id: "rv2",
      author: "Priya Naidoo",
      avatar: avatarUrl("priya"),
      rating: 5,
      body: "Honest diagnosis, no upsell. Explained every line on the invoice.",
      date: "1 week ago",
    },
    {
      id: "rv3",
      author: "Tony Gitau",
      avatar: avatarUrl("tony"),
      rating: 4,
      body: "Great work on the drivetrain. Turnaround was a day longer than quoted but the fix held.",
      date: "3 weeks ago",
      response: "Fair — parts were held up at the supplier. Thanks for the patience.",
    },
  ],
  ads: [],
  about: {
    biography:
      "Marcus started turning wrenches in his father's garage at 16 and opened Reed Auto Works in 2018. He specialises in driveability diagnostics — the intermittent faults other shops hand back — and has published over 60 tutorials for the MotiZ community.",
    certifications: ["ASE Master Technician", "L1 Advanced Engine Performance", "Hybrid HV Safety Level 2"],
    experience: "14 years — independent shop, 6 years dealership drivetrain line",
    garage: "Reed Auto Works",
    services: [
      "Engine diagnostics",
      "Transmission service",
      "Brake systems",
      "Suspension & steering",
      "Pre-purchase inspections",
      "Hybrid battery health",
    ],
    hours: [
      { day: "Mon – Fri", time: "8:00 – 18:00" },
      { day: "Saturday", time: "9:00 – 14:00" },
      { day: "Sunday", time: "Closed" },
    ],
    phone: "+254 700 000 000",
    email: "hello@reedautoworks.co.ke",
    address: "Baba Dogo Road, Ruaraka, Nairobi",
    specializations: ["Driveability diagnostics", "Hybrid systems", "Timing & valvetrain"],
    brands: ["Toyota", "Honda", "Subaru", "Nissan", "Mazda", "Mitsubishi"],
    languages: ["English", "Swahili"],
  },
};

const autoxpress: Profile = {
  username: "autoxpress",
  displayName: "AutoXpress",
  accountType: "business",
  roleLabel: "Verified Business",
  verified: true,
  avatar: avatarUrl("autoxpress"),
  cover: photoUrl("1568605117036-5fe5e7bab0b7", 1600),
  bio: "Tyres, batteries and fitting across East Africa. 40+ branches, same-day fitting, genuine parts only.",
  location: "Westlands, Nairobi",
  shopName: "AutoXpress Kenya",
  memberSince: "January 2022",
  website: "autoxpress.co.ke",
  socials: [{ label: "X", url: "#" }],
  stats: {
    followers: 86200,
    following: 48,
    posts: 96,
    videos: 24,
    reputation: 4120,
    reviews: 1890,
  },
  posts: [
    {
      id: "ap1",
      time: "5 hours ago",
      text: "Rainy season check: tread below 3mm doubles your wet stopping distance. Free tread and battery check at any branch this month.",
      images: [photoUrl("1583121274602-3e2820c69888")],
      likes: 412,
      shares: 88,
      sponsored: true,
      comments: [
        {
          id: "ac1",
          author: "Sarah Kimani",
          avatar: avatarUrl("sarah"),
          time: "3 hr",
          text: "Did this at the Ruaraka branch, took 10 minutes.",
          likes: 12,
        },
      ],
    },
  ],
  videos: [
    {
      id: "av1",
      title: "How we fit and balance in under 20 minutes",
      thumbnail: photoUrl("1568605117036-5fe5e7bab0b7", 600),
      duration: "2:10",
      views: 88200,
      likes: 4100,
      comments: 210,
      kind: "Ad",
    },
    {
      id: "av2",
      title: "Battery health explained",
      thumbnail: photoUrl("1555215695-3004980ad54e", 600),
      duration: "4:02",
      views: 31400,
      likes: 1820,
      comments: 94,
      kind: "Community",
    },
  ],
  reviews: [
    {
      id: "arv1",
      author: "Kevin Otieno",
      avatar: avatarUrl("kevin"),
      rating: 5,
      body: "Fast fitting, fair price, no surprise charges at the counter.",
      date: "4 days ago",
    },
  ],
  ads: [
    {
      id: "ad1",
      title: "Free tread & battery check — all branches",
      body: "Book online, walk in, out in 15 minutes. Valid through the rainy season.",
      image: photoUrl("1583121274602-3e2820c69888", 800),
      cta: "Book a slot",
      impressions: 412000,
      clicks: 9840,
    },
    {
      id: "ad2",
      title: "Buy 3 tyres, get the 4th at half price",
      body: "Selected sizes, fitting and balancing included.",
      image: photoUrl("1568605117036-5fe5e7bab0b7", 800),
      cta: "See sizes",
      impressions: 288000,
      clicks: 7210,
    },
  ],
  about: {
    biography:
      "AutoXpress is East Africa's largest tyre and battery retailer, operating over 40 branches with certified fitting centres and a genuine-parts guarantee.",
    certifications: ["ISO 9001 Certified", "Authorised Bridgestone Dealer"],
    experience: "Serving East African drivers since 1998",
    garage: "AutoXpress Kenya",
    services: ["Tyre fitting", "Wheel alignment", "Battery replacement", "Brake service", "Oil change"],
    hours: [
      { day: "Mon – Sat", time: "8:00 – 19:00" },
      { day: "Sunday", time: "9:00 – 16:00" },
    ],
    phone: "+254 709 000 000",
    email: "care@autoxpress.co.ke",
    address: "Mpaka Road, Westlands, Nairobi",
    specializations: ["Tyres", "Batteries", "Alignment"],
    brands: ["Bridgestone", "Michelin", "Dunlop", "Chloride Exide"],
    languages: ["English", "Swahili"],
  },
};

const sarah: Profile = {
  username: "sarahk",
  displayName: "Sarah Kimani",
  accountType: "driver",
  roleLabel: "Driver",
  verified: false,
  avatar: avatarUrl("sarah"),
  cover: photoUrl("1503376780353-7e6692767b70", 1600),
  bio: "Weekend wrencher. Keeping a 2009 Vitz alive out of pure stubbornness.",
  location: "Thika, Kenya",
  memberSince: "August 2024",
  socials: [],
  stats: {
    followers: 412,
    following: 268,
    posts: 37,
    videos: 3,
    reputation: 610,
    reviews: 0,
  },
  posts: [
    {
      id: "sp1",
      time: "Yesterday",
      text: "First time changing my own brake pads using a MotiZ tutorial. Took me three hours instead of one, but they work.",
      images: [photoUrl("1599256871679-1e9b0ba8b794")],
      likes: 128,
      shares: 4,
      comments: [
        {
          id: "sc1",
          author: "Marcus Reed",
          avatar: avatarUrl("marcus"),
          time: "20 hr",
          text: "Three hours the first time is normal. Next set will be 45 minutes.",
          likes: 31,
          replies: [
            {
              id: "sc1r1",
              author: "Sarah Kimani",
              avatar: avatarUrl("sarah"),
              time: "18 hr",
              text: "Holding you to that.",
              likes: 9,
            },
          ],
        },
      ],
    },
  ],
  videos: [
    {
      id: "sv1",
      title: "My first brake job (chaotic)",
      thumbnail: photoUrl("1599256871679-1e9b0ba8b794", 600),
      duration: "3:41",
      views: 2140,
      likes: 180,
      comments: 24,
      kind: "Short",
    },
  ],
  reviews: [],
  ads: [],
  about: {
    biography:
      "Marketing manager by day, driveway mechanic on weekends. Documenting every repair on a 2009 Toyota Vitz so other first-timers know what to expect.",
    certifications: [],
    experience: "2 years of DIY maintenance",
    services: [],
    hours: [],
    specializations: ["Basic maintenance", "Brakes"],
    brands: ["Toyota"],
    languages: ["English", "Swahili", "Kikuyu"],
  },
};

export const PROFILES: Profile[] = [marcus, autoxpress, sarah];

export function getProfile(username: string): Profile {
  return (
    PROFILES.find((p) => p.username.toLowerCase() === username.toLowerCase()) ?? marcus
  );
}

export interface SuggestedAccount {
  username: string;
  name: string;
  role: string;
  avatar: string;
  verified?: boolean;
  followers: number;
}

export const SUGGESTED: SuggestedAccount[] = [
  { username: "elenav", name: "Elena Vasquez", role: "Verified Mechanic", avatar: avatarUrl("elena"), verified: true, followers: 18200 },
  { username: "dimitrik", name: "Dimitri Kovac", role: "Performance Shop", avatar: avatarUrl("dimitri"), verified: true, followers: 12400 },
  { username: "samcole", name: "Sam Cole", role: "Truck Specialist", avatar: avatarUrl("sam"), followers: 8600 },
  { username: "autoxpress", name: "AutoXpress", role: "Verified Business", avatar: avatarUrl("autoxpress"), verified: true, followers: 86200 },
];

export const MUTUALS: SuggestedAccount[] = [
  { username: "tonyg", name: "Tony Gitau", role: "Mechanic", avatar: avatarUrl("tony"), followers: 2100 },
  { username: "priyan", name: "Priya Naidoo", role: "Driver", avatar: avatarUrl("priya"), followers: 940 },
  { username: "kevino", name: "Kevin Otieno", role: "Parts Seller", avatar: avatarUrl("kevin"), followers: 3400 },
];

export interface ActivityItem {
  id: string;
  kind: "comment" | "like" | "upload" | "review";
  text: string;
  time: string;
}

export const ACTIVITY: ActivityItem[] = [
  { id: "a1", kind: "upload", text: "Uploaded “Subaru head gasket — diagnose before teardown”", time: "2 d" },
  { id: "a2", kind: "comment", text: "Replied to Elena Vasquez on a wiring harness thread", time: "3 d" },
  { id: "a3", kind: "review", text: "Received a 5-star review from James Wanjiru", time: "4 d" },
  { id: "a4", kind: "like", text: "Liked “Best technique for a stuck oxygen sensor”", time: "5 d" },
  { id: "a5", kind: "comment", text: "Answered a question about CVT shudder", time: "1 w" },
];
