export type Role = "mechanic" | "customer" | "admin";

export interface MockUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  shopName?: string;
  subscribed?: boolean;
  avatar?: string;
}

export interface Tutorial {
  id: string;
  title: string;
  problem: string;
  vehicle: string;
  mechanic: string;
  mechanicId: string;
  shop: string;
  duration: string;
  views: number;
  rating: number;
  reviews: number;
  difficulty: "Easy" | "Medium" | "Hard";
  thumbnail: string;
  tags: string[];
  uploadedAt: string;
  premium: boolean;
}

export interface Manual {
  id: string;
  title: string;
  vehicle: string;
  year: string;
  mechanic: string;
  pages: number;
  price: number;
  rating: number;
  reviews: number;
  downloads: number;
  cover: string;
  category: string;
}

export interface Review {
  id: string;
  author: string;
  role: string;
  rating: number;
  body: string;
  target: string;
  date: string;
}

export interface Thread {
  id: string;
  title: string;
  author: string;
  shop: string;
  replies: number;
  views: number;
  lastActivity: string;
  vehicle: string;
  solved: boolean;
  excerpt: string;
}

const thumb = (seed: string) =>
  `https://images.unsplash.com/photo-${seed}?auto=format&fit=crop&w=800&q=60`;

export const tutorials: Tutorial[] = [
  {
    id: "t1",
    title: "Diagnosing P0420 Catalytic Converter Code on 2015 Honda Civic",
    problem: "Check Engine Light — P0420",
    vehicle: "Honda Civic 2012–2015",
    mechanic: "Marcus Reed",
    mechanicId: "m1",
    shop: "Reed Auto Works",
    duration: "12:43",
    views: 48210,
    rating: 4.9,
    reviews: 312,
    difficulty: "Medium",
    thumbnail: thumb("1486006920555-c77dcf18193c"),
    tags: ["OBD2", "Exhaust", "Honda"],
    uploadedAt: "3 days ago",
    premium: false,
  },
  {
    id: "t2",
    title: "Replacing a Leaking Valve Cover Gasket — Step by Step",
    problem: "Oil leak from top of engine",
    vehicle: "Toyota Camry 2007–2011",
    mechanic: "Elena Vasquez",
    mechanicId: "m2",
    shop: "Vasquez Garage",
    duration: "18:02",
    views: 91432,
    rating: 4.8,
    reviews: 540,
    difficulty: "Easy",
    thumbnail: thumb("1632823471565-1ecdf5c6da77"),
    tags: ["Engine", "Gaskets", "Toyota"],
    uploadedAt: "1 week ago",
    premium: false,
  },
  {
    id: "t3",
    title: "BMW N54 High-Pressure Fuel Pump Replacement",
    problem: "Rough idle, long crank times",
    vehicle: "BMW 335i 2007–2010",
    mechanic: "Dimitri Kovac",
    mechanicId: "m3",
    shop: "Kovac Performance",
    duration: "34:17",
    views: 22890,
    rating: 5.0,
    reviews: 188,
    difficulty: "Hard",
    thumbnail: thumb("1542362567-b07e54358753"),
    tags: ["BMW", "Fuel System", "Turbo"],
    uploadedAt: "2 weeks ago",
    premium: true,
  },
  {
    id: "t4",
    title: "Brake Pad & Rotor Replacement — Ford F-150",
    problem: "Squealing brakes, vibration",
    vehicle: "Ford F-150 2015–2020",
    mechanic: "Sam Cole",
    mechanicId: "m4",
    shop: "Cole Truck Service",
    duration: "22:09",
    views: 67120,
    rating: 4.7,
    reviews: 412,
    difficulty: "Easy",
    thumbnail: thumb("1599256871679-1e9b0ba8b794"),
    tags: ["Brakes", "Ford", "Trucks"],
    uploadedAt: "5 days ago",
    premium: false,
  },
  {
    id: "t5",
    title: "Subaru Head Gasket Failure — Diagnose Before You Tear Down",
    problem: "Overheating, white smoke",
    vehicle: "Subaru Outback 2010–2014",
    mechanic: "Marcus Reed",
    mechanicId: "m1",
    shop: "Reed Auto Works",
    duration: "27:48",
    views: 39501,
    rating: 4.9,
    reviews: 245,
    difficulty: "Hard",
    thumbnail: thumb("1605618826115-fb9e775cf795"),
    tags: ["Subaru", "Engine", "Cooling"],
    uploadedAt: "1 month ago",
    premium: true,
  },
  {
    id: "t6",
    title: "Diagnosing an Intermittent No-Start — Starter vs Battery vs ECU",
    problem: "Car won't start sometimes",
    vehicle: "Universal",
    mechanic: "Elena Vasquez",
    mechanicId: "m2",
    shop: "Vasquez Garage",
    duration: "15:30",
    views: 102441,
    rating: 4.9,
    reviews: 689,
    difficulty: "Medium",
    thumbnail: thumb("1597007030739-6d2e7172ee6c"),
    tags: ["Electrical", "Diagnostics"],
    uploadedAt: "2 months ago",
    premium: false,
  },
];

export const manuals: Manual[] = [
  {
    id: "mn1",
    title: "Honda Civic Complete Service Manual (10th Gen)",
    vehicle: "Honda Civic",
    year: "2016–2021",
    mechanic: "Marcus Reed",
    pages: 1842,
    price: 39,
    rating: 4.9,
    reviews: 1204,
    downloads: 8120,
    cover: thumb("1568605117036-5fe5e7bab0b7"),
    category: "Service",
  },
  {
    id: "mn2",
    title: "BMW N54 Engine Tuning & Repair Bible",
    vehicle: "BMW 335i / 535i / 135i",
    year: "2007–2013",
    mechanic: "Dimitri Kovac",
    pages: 612,
    price: 59,
    rating: 5.0,
    reviews: 432,
    downloads: 3210,
    cover: thumb("1555215695-3004980ad54e"),
    category: "Performance",
  },
  {
    id: "mn3",
    title: "Ford F-150 Owner's Workshop Handbook",
    vehicle: "Ford F-150",
    year: "2015–2023",
    mechanic: "Sam Cole",
    pages: 980,
    price: 29,
    rating: 4.7,
    reviews: 612,
    downloads: 5410,
    cover: thumb("1583121274602-3e2820c69888"),
    category: "Service",
  },
  {
    id: "mn4",
    title: "Toyota Camry Electrical Wiring Diagrams",
    vehicle: "Toyota Camry",
    year: "2007–2017",
    mechanic: "Elena Vasquez",
    pages: 320,
    price: 19,
    rating: 4.8,
    reviews: 240,
    downloads: 2980,
    cover: thumb("1503376780353-7e6692767b70"),
    category: "Wiring",
  },
];

export const reviews: Review[] = [
  {
    id: "r1",
    author: "Brian K.",
    role: "Customer",
    rating: 5,
    body: "“Bought my first car at 21. Three years later I've rebuilt almost everything on it.",
    target: "Marcus Reed",
    date: "2 days ago",
  },
  {
    id: "r2",
    author: "Priya N.",
    role: "Customer",
    rating: 5,
    body: "Started posting my weekend builds just for fun. Somehow people from three different countries started following along.",
    target: "Dimitri Kovac",
    date: "1 week ago",
  },
  {
    id: "r3",
    author: "Tony G.",
    role: "Mechanic",
    rating: 4,
    body: "There's nothing better than finding someone who understands why you spent your entire Saturday working on a car.",
    target: "Elena Vasquez",
    date: "3 days ago",
  },
  {
    id: "r4",
    author: "Sarah K.",
    role: "Customer",
    rating: 5,
    body: "Cole's brake video is the clearest one online. Did the job in my driveway.",
    target: "Sam Cole",
    date: "5 days ago",
  },
];

export const threads: Thread[] = [
  {
    id: "th1",
    title: "Audi B8 S4 random misfire only when cold — coils replaced",
    author: "Dimitri Kovac",
    shop: "Kovac Performance",
    replies: 14,
    views: 322,
    lastActivity: "12 min ago",
    vehicle: "Audi S4 2013",
    solved: false,
    excerpt: "Replaced all 8 coils + plugs, cleared codes, still throws P0303 cold. Fuel trims look OK at idle...",
  },
  {
    id: "th2",
    title: "Best technique for stuck oxygen sensor on rusted exhaust?",
    author: "Sam Cole",
    shop: "Cole Truck Service",
    replies: 28,
    views: 891,
    lastActivity: "1 hr ago",
    vehicle: "Ford F-250 2009",
    solved: true,
    excerpt: "Tried PB Blaster overnight, MAP gas heat, the special socket — almost rounded it. What's working for you guys?",
  },
  {
    id: "th3",
    title: "CVT shudder at 45 mph — fluid flush or replace?",
    author: "Elena Vasquez",
    shop: "Vasquez Garage",
    replies: 9,
    views: 204,
    lastActivity: "4 hr ago",
    vehicle: "Nissan Rogue 2016",
    solved: false,
    excerpt: "Customer brought in with classic CVT shudder. Fluid looks dark but not burnt. Wondering if a flush is risky here.",
  },
  {
    id: "th4",
    title: "Anyone seeing this new VAG software glitch after MQB update?",
    author: "Marcus Reed",
    shop: "Reed Auto Works",
    replies: 6,
    views: 142,
    lastActivity: "Yesterday",
    vehicle: "VW Golf MK7",
    solved: false,
    excerpt: "Post-update, infotainment loses CarPlay handshake intermittently. VCDS shows no faults...",
  },
];

export const stats = {
  mechanics: 2840,
  tutorials: 14290,
  manuals: 1820,
  problemsSolved: 482910,
};
