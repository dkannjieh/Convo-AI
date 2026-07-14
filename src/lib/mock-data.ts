export type Channel = "whatsapp" | "instagram" | "website" | "email";
export type LeadStatus = "hot" | "warm" | "cold" | "tire-kicker" | "customer";

export type MessageCard =
  | { kind: "matchmaker"; step: number; answers: string[]; done?: boolean }
  | { kind: "softCapture"; offer: string; submitted?: boolean; email?: string }
  | { kind: "recommendation"; productId: string };

export interface Message {
  id: string;
  from: "lead" | "ai" | "human";
  text?: string;
  at: string;
  card?: MessageCard;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  tag: string;
  blurb: string;
}

export const products: Product[] = [
  { id: "p1", name: "Milano 3-Seater Sofa", price: 3200, tag: "Premium", blurb: "Italian leather, 10-year frame warranty, white-glove delivery." },
  { id: "p2", name: "Linden Modular Sectional", price: 1890, tag: "Mid-range", blurb: "Stain-resistant boucle, configurable, 5-day shipping." },
  { id: "p3", name: "Harbor Loft Loveseat", price: 749, tag: "Budget", blurb: "Compact, kid-friendly fabric, ships next day." },
];


export interface Lead {
  id: string;
  name: string;
  avatar: string;
  channel: Channel;
  status: LeadStatus;
  score: number;
  product: string;
  lastMessage: string;
  lastAt: string;
  unread: number;
  email?: string;
  emailSource?: "soft-capture" | "checkout" | "manual";
  syncedToCustomerList?: boolean;
  crm: {
    budget: string;
    timeline: string;
    drivers: string[];
    roadblocks: string[];
    ltv: number;
    scoreBreakdown: { label: string; delta: number; tone: "won" | "warm" | "hot" | "cold" }[];
  };
  messages: Message[];
}

export const matchmakerQuiz: {
  step: number;
  question: string;
  options: { value: string; label: string }[];
}[] = [
  {
    step: 0,
    question: "What's your budget?",
    options: [
      { value: "Under $500", label: "Under $500" },
      { value: "$500 – $1,500", label: "$500 – $1,500" },
      { value: "$1,500 – $3,000", label: "$1,500 – $3,000" },
      { value: "Premium ($3k+)", label: "Premium ($3k+)" },
    ],
  },
  {
    step: 1,
    question: "Who'll be using it most?",
    options: [
      { value: "Just me", label: "Just me" },
      { value: "Couple", label: "Couple" },
      { value: "Family with kids", label: "Family with kids" },
      { value: "Hosting often", label: "Hosting often" },
    ],
  },
  {
    step: 2,
    question: "What matters most?",
    options: [
      { value: "Comfort", label: "Comfort" },
      { value: "Looks", label: "Style & looks" },
      { value: "Durability", label: "Durability" },
      { value: "Best price", label: "Best price" },
    ],
  },
];

export function pickRecommendation(answers: string[]): string {
  const budget = answers[0] ?? "";
  if (budget.includes("Premium") || budget.includes("$1,500")) return "p1";
  if (budget.includes("$500")) return "p2";
  return "p3";
}


export const leads: Lead[] = [
  {
    id: "1",
    name: "Amelia Rivera",
    avatar: "AR",
    channel: "whatsapp",
    status: "hot",
    score: 92,
    product: "Italian Leather Sofa — 3 Seater",
    lastMessage: "Can you deliver by Friday?",
    lastAt: "2m",
    unread: 2,
    crm: {
      budget: "$2,800 – $3,400",
      timeline: "This week",
      drivers: ["Comfort", "Premium leather", "Fast delivery"],
      roadblocks: ["Wants free delivery", "Comparing to West Elm"],
      ltv: 3200,
      scoreBreakdown: [
        { label: "Budget confirmed: $2.8k–$3.4k", delta: 30, tone: "won" },
        { label: "Urgency: needs delivery by Friday", delta: 28, tone: "hot" },
        { label: "Specific product interest (Milano 3-seater)", delta: 22, tone: "won" },
        { label: "Comparing competitor (West Elm)", delta: -8, tone: "warm" },
      ],
    },
    messages: [
      { id: "m1", from: "lead", text: "Hi, is the Milano sofa still in stock?", at: "10:02" },
      { id: "m2", from: "ai", text: "Hi Amelia! Yes, the Milano 3-seater in cognac leather is in stock — we have 2 left. Are you considering it for a specific room?", at: "10:02" },
      { id: "m3", from: "lead", text: "Yes living room. What's the best price you can do?", at: "10:05" },
      { id: "m4", from: "ai", text: "It's $3,200 and includes a 10-year frame warranty. For this week only I can include white-glove delivery (normally $180) at no cost. Would that work?", at: "10:05" },
      { id: "m5", from: "lead", text: "Can you deliver by Friday?", at: "10:09" },
    ],
  },
  {
    id: "2",
    name: "Marcus Chen",
    avatar: "MC",
    channel: "instagram",
    status: "warm",
    score: 64,
    product: "75\" OLED Smart TV",
    lastMessage: "Does it come with wall mount?",
    lastAt: "14m",
    unread: 1,
    crm: {
      budget: "$1,800 – $2,200",
      timeline: "2–3 weeks",
      drivers: ["Picture quality", "Gaming 120Hz"],
      roadblocks: ["Needs wall mount included"],
      ltv: 2100,
      scoreBreakdown: [
        { label: "Budget range disclosed: $1.8k–$2.2k", delta: 24, tone: "won" },
        { label: "Specific model interest (LG C3 OLED)", delta: 20, tone: "won" },
        { label: "Timeline soft: 2–3 weeks", delta: 12, tone: "warm" },
        { label: "Objection: wants mount bundled", delta: -6, tone: "warm" },
      ],
    },
    messages: [
      { id: "m1", from: "lead", text: "Hey saw your reel on the C3 OLED", at: "09:40" },
      { id: "m2", from: "ai", text: "Glad it caught your eye! The 77\" C3 is one of our best for gaming — true 120Hz, HDMI 2.1, near-zero input lag. What size room is it for?", at: "09:40" },
      { id: "m3", from: "lead", text: "Does it come with wall mount?", at: "09:46" },
    ],
  },
  {
    id: "3",
    name: "Priya Shah",
    avatar: "PS",
    channel: "website",
    status: "hot",
    score: 88,
    product: "Bosch 800 Series Dishwasher",
    lastMessage: "I'm ready to order — payment link?",
    lastAt: "32m",
    unread: 0,
    crm: {
      budget: "$1,200",
      timeline: "Today",
      drivers: ["Quiet operation", "Stainless tub"],
      roadblocks: [],
      ltv: 1200,
      scoreBreakdown: [
        { label: "Explicit buy intent: 'ready to order'", delta: 34, tone: "won" },
        { label: "Timeline: today", delta: 26, tone: "hot" },
        { label: "Budget matched: $1.2k", delta: 20, tone: "won" },
        { label: "No objections raised", delta: 8, tone: "won" },
      ],
    },
    messages: [
      { id: "m1", from: "lead", text: "Looking for the quietest dishwasher under $1500", at: "08:11" },
      { id: "m2", from: "ai", text: "Bosch 800 Series at 42 dBA — that's quieter than a library. In stock at $1,199 with free install this week.", at: "08:11" },
      { id: "m3", from: "lead", text: "I'm ready to order — payment link?", at: "08:20" },
    ],
  },
  {
    id: "4",
    name: "Devon Hayes",
    avatar: "DH",
    channel: "whatsapp",
    status: "tire-kicker",
    score: 18,
    product: "Various",
    lastMessage: "Just looking around",
    lastAt: "1h",
    unread: 0,
    crm: {
      budget: "Unknown",
      timeline: "No urgency",
      drivers: ["Curious"],
      roadblocks: ["No real intent"],
      ltv: 0,
      scoreBreakdown: [
        { label: "Vague ask: 'cheapest tv'", delta: 6, tone: "cold" },
        { label: "No budget or timeline shared", delta: -18, tone: "cold" },
        { label: "Disengaged reply: 'just looking'", delta: -14, tone: "cold" },
      ],
    },
    messages: [
      { id: "m1", from: "lead", text: "what's your cheapest tv", at: "07:30" },
      { id: "m2", from: "ai", text: "We have entry-level 4K TVs starting at $329. Looking for a specific size or room?", at: "07:30" },
      { id: "m3", from: "lead", text: "Just looking around", at: "07:31" },
    ],
  },
  {
    id: "5",
    name: "Sofia Martinelli",
    avatar: "SM",
    channel: "email",
    status: "customer",
    score: 100,
    product: "Repeat — Espresso Machine",
    lastMessage: "Loving the sofa, thinking about an espresso machine next.",
    lastAt: "3h",
    unread: 0,
    crm: {
      budget: "$800 – $1,400",
      timeline: "Next month",
      drivers: ["Brand trust", "Repeat buyer"],
      roadblocks: [],
      ltv: 7800,
      scoreBreakdown: [
        { label: "Existing customer — LTV $7.8k", delta: 40, tone: "won" },
        { label: "Positive sentiment: 'loving the sofa'", delta: 24, tone: "won" },
        { label: "Cross-sell interest: espresso machine", delta: 22, tone: "won" },
        { label: "Timeline: next month", delta: 14, tone: "warm" },
      ],
    },
    messages: [
      { id: "m1", from: "lead", text: "Loving the sofa, thinking about an espresso machine next.", at: "Yesterday" },
      { id: "m2", from: "ai", text: "So happy to hear that! Based on your taste I'd suggest the Breville Oracle Touch — fully automatic, café-quality. Want me to set one aside?", at: "Yesterday" },
    ],
  },
  {
    id: "6",
    name: "Jordan Blake",
    avatar: "JB",
    channel: "instagram",
    status: "cold",
    score: 34,
    product: "Sectional Sofa",
    lastMessage: "Maybe next quarter",
    lastAt: "1d",
    unread: 0,
    crm: {
      budget: "Unknown",
      timeline: "Q2",
      drivers: ["Aesthetic"],
      roadblocks: ["No budget yet"],
      ltv: 0,
      scoreBreakdown: [
        { label: "Price pushback: 'but pricey'", delta: -10, tone: "warm" },
        { label: "Timeline distant: next quarter", delta: -12, tone: "cold" },
        { label: "Style interest recorded", delta: 10, tone: "warm" },
      ],
    },
    messages: [
      { id: "m1", from: "lead", text: "Cute sectional but pricey", at: "Mon" },
      { id: "m2", from: "ai", text: "Totally fair. We do offer 0% financing over 12 months — would that change things?", at: "Mon" },
      { id: "m3", from: "lead", text: "Maybe next quarter", at: "Mon" },
    ],
  },
];

export const insights = [
  {
    id: "i1",
    title: "12 past customers haven't bought in 6+ months",
    body: "Run a 'We miss you' reactivation campaign with a 10% loyalty code. Projected revenue: $4,200.",
    cta: "Launch campaign",
    tone: "ai" as const,
  },
  {
    id: "i2",
    title: "Hot leads waiting on payment links",
    body: "3 hot leads (>80 score) asked to buy in the last hour. Generate payment links to close today.",
    cta: "Review leads",
    tone: "hot" as const,
  },
  {
    id: "i3",
    title: "Tire-kicker volume up 22%",
    body: "AI auto-handled 47 low-intent chats this week, saving ~6.2 hours of your time.",
    cta: "See breakdown",
    tone: "won" as const,
  },
];

export const campaigns = [
  { id: "c1", name: "Spring Reactivation — Past Customers", segment: "Past Customers", sent: 412, openRate: 58, clickRate: 19, revenue: 8420, status: "Active" },
  { id: "c2", name: "Warm Lead Nudge — 15% Off", segment: "Warm Leads", sent: 198, openRate: 64, clickRate: 28, revenue: 5210, status: "Active" },
  { id: "c3", name: "Holiday Preview — VIPs", segment: "VIP Customers", sent: 84, openRate: 81, clickRate: 42, revenue: 12300, status: "Scheduled" },
];
