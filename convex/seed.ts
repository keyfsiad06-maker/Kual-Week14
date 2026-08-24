import { mutation } from "./_generated/server";
import { v } from "convex/values";

/**
 * Fills the `events` table with the demo events the landing page used to hard-code.
 *
 * Run it once from the terminal:
 *     npx convex run seed:demoEvents
 *
 * Or click "Load demo events" in the app's empty state. It's idempotent — if
 * events already exist it does nothing, so you can't create duplicates by
 * running it twice.
 */
export const demoEvents = mutation({
  args: { force: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("events").take(1);
    if (existing.length > 0 && !args.force) {
      return { inserted: 0, skipped: true };
    }

    const DAY = 24 * 60 * 60 * 1000;
    const now = Date.now();

    let inserted = 0;
    for (const [index, event] of DEMO.entries()) {
      // Spread the demo events across the next few weeks so they're always
      // "upcoming", no matter when you seed.
      const startsAt = now + (index + 2) * DAY + 18 * 60 * 60 * 1000;

      await ctx.db.insert("events", {
        ...event,
        startsAt,
        date: new Date(startsAt).toLocaleString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        }),
        price: "Free",
        attendeeCount: 4 + ((index * 7) % 23),
        organizerId: undefined,
      });
      inserted++;
    }

    return { inserted, skipped: false };
  },
});

const u = (id: string, w = 800) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

const DEMO = [
  {
    title: "Boom Site Landing Hike",
    description:
      "An easy riverside hike along the old boom site, followed by a tree talk from a local naturalist. Bring water and shoes you don't mind getting muddy.",
    city: "Minneapolis, MN",
    location: "Boom Site Landing, Stillwater",
    category: "Travel and Outdoor",
    online: false,
    org: "Hiking Twin Cities Tree Talk",
    grad: "linear-gradient(135deg,#3a6b4f,#8bbf6a)",
    emoji: "🥾",
    img: u("1551632811-561732d1e306"),
  },
  {
    title: "THE GREAT MINGLE: Come Curious. Who Will You Meet?",
    description:
      "A structured mingling night for people who hate mingling. Short prompted conversations, rotating partners, zero small talk about the weather.",
    city: "Minneapolis, MN",
    location: "The Hewing Hotel, North Loop",
    category: "Social Activities",
    online: false,
    org: "Tribe of One Love",
    grad: "linear-gradient(135deg,#1f2937,#4b5563)",
    emoji: "🍸",
    img: u("1514362545857-3bc16c4c7d1b"),
  },
  {
    title: "Break the Bubble @ Broken Clock Brewing Cooperative",
    description:
      "Show up alone, leave with people. We take over a corner of the taproom, hand out name tags, and make introductions all evening.",
    city: "Minneapolis, MN",
    location: "Broken Clock Brewing Cooperative",
    category: "Social Activities",
    online: false,
    org: "Make New Friends! - Break the Bubble",
    grad: "linear-gradient(135deg,#374151,#9ca3af)",
    emoji: "🍺",
    img: u("1436076863939-06870fe779c2"),
  },
  {
    title: "PURE PRESENCE: Eye Gazing for Connection & Self-Observation",
    description:
      "A guided practice in sustained eye contact and quiet attention. Strange for the first two minutes, surprisingly moving for the next forty.",
    city: "Minneapolis, MN",
    location: "Lake Street Studio",
    category: "Health and Wellbeing",
    online: false,
    org: "Tribe of One Love",
    grad: "linear-gradient(135deg,#5b7cc4,#a8c0e8)",
    emoji: "👁️",
    img: u("1516585427167-9f4af9627e6c"),
  },
  {
    title: "THE DEEP END: Conversations Below the Surface",
    description:
      "One question, one circle, two hours. We go past the job-and-hometown script into what people actually think about.",
    city: "Minneapolis, MN",
    location: "Powderhorn Park Community Room",
    category: "Social Activities",
    online: false,
    org: "Tribe of One Love",
    grad: "linear-gradient(135deg,#0f3d5c,#2a6f97)",
    emoji: "🌊",
    img: u("1523240795612-9a054b0db644"),
  },
  {
    title: "Break the Bubble @ Sociable Cider Werks",
    description:
      "Same friendly format, different taproom. Newcomers especially welcome — there's always someone whose job it is to talk to you.",
    city: "Minneapolis, MN",
    location: "Sociable Cider Werks, NE Minneapolis",
    category: "Social Activities",
    online: false,
    org: "Make New Friends! - Break the Bubble",
    grad: "linear-gradient(135deg,#b45309,#f59e0b)",
    emoji: "🍎",
    img: u("1514361892635-6b07e31e75f9"),
  },
  {
    title: "Mississippi River Gorge Walk",
    description:
      "A four-mile out-and-back through the gorge, with stops at the overlooks. Moderate pace, dogs on leashes welcome.",
    city: "Minneapolis, MN",
    location: "Mississippi River Gorge trailhead",
    category: "Travel and Outdoor",
    online: false,
    org: "Twin Cities Hiking Kulan",
    grad: "linear-gradient(135deg,#4d7c0f,#a3b18a)",
    emoji: "🌼",
    img: u("1467377791767-c929b5dc9a23"),
  },
  {
    title: "AAPI Happy Hour",
    description:
      "A monthly no-agenda happy hour for the Twin Cities AAPI community and friends. First round of appetizers is on the group.",
    city: "Saint Paul, MN",
    location: "Hmongtown Marketplace",
    category: "Social Activities",
    online: false,
    org: "Twin Cities Asian American Community",
    grad: "linear-gradient(135deg,#7f1d1d,#b91c1c)",
    emoji: "🍻",
    img: u("1530023367847-a683933f4172"),
  },
  {
    title: "How to Change Your Attachment Style: Move from Anxious to Secure",
    description:
      "A workshop on recognizing anxious attachment patterns and the concrete habits that move you toward secure attachment. Replay sent to everyone who registers.",
    city: "Online",
    location: "Online event",
    category: "Health and Wellbeing",
    online: true,
    org: "Empowered Latina Women",
    grad: "linear-gradient(135deg,#be123c,#fb7185)",
    emoji: "💗",
    img: u("1522075469751-3a6694fb2f61"),
  },
  {
    title: "Live Study Group! PL-300 and DP-600",
    description:
      "Working through practice questions together for the Microsoft PL-300 and DP-600 exams. Bring your sticking points.",
    city: "Online",
    location: "Online event",
    category: "Hobbies and Passions",
    online: true,
    org: "Higher Education Power BI User Group",
    grad: "linear-gradient(135deg,#1e3a8a,#3b82f6)",
    emoji: "📊",
    img: u("1551288049-bebda4e38f71"),
  },
  {
    title: "AI Agents Are Here — Learn How to Deploy on AWS (Hands-On)",
    description:
      "A hands-on session building and deploying a small agent to AWS. Bring a laptop and an AWS account with billing enabled.",
    city: "Online",
    location: "Online event",
    category: "Hobbies and Passions",
    online: true,
    org: "The Houston Amazon Web Services Group",
    grad: "linear-gradient(135deg,#111827,#f59e0b)",
    emoji: "🤖",
    img: u("1531482615713-2afd69097998"),
  },
  {
    title: "Break Up With Your Attachment Pattern - Monthly",
    description:
      "A monthly group call on relationship patterns, with a short teaching segment and open Q&A at the end.",
    city: "Online",
    location: "Online event",
    category: "Health and Wellbeing",
    online: true,
    org: "Relationship Wellness",
    grad: "linear-gradient(135deg,#9d174d,#f472b6)",
    emoji: "💔",
    img: u("1518199266791-5375a83190b7"),
  },
  {
    title: "Sunrise Run Club — Chain of Lakes",
    description:
      "Five easy miles around Bde Maka Ska at conversational pace, coffee afterwards. All speeds welcome, nobody gets dropped.",
    city: "Minneapolis, MN",
    location: "Bde Maka Ska north parking lot",
    category: "Sports and Fitness",
    online: false,
    org: "Lakes Run Collective",
    grad: "linear-gradient(135deg,#0891b2,#22d3ee)",
    emoji: "🏃",
    img: u("1476480862126-209bfaa8edc8"),
  },
  {
    title: "Beginner Board Game Night",
    description:
      "Teaching tables for modern board games — no experience needed, we explain everything. Games provided, snacks shared.",
    city: "Saint Paul, MN",
    location: "Tabletop Cafe, Grand Ave",
    category: "Hobbies and Passions",
    online: false,
    org: "Twin Cities Tabletop",
    grad: "linear-gradient(135deg,#7c3aed,#c4b5fd)",
    emoji: "🎲",
    img: u("1610890716171-6b1bb98ffd09"),
  },
  {
    title: "Chicago Rooftop Sunset Social",
    description:
      "Golden hour on a West Loop rooftop with a friendly crowd. Come for the skyline, stay for the people.",
    city: "Chicago, IL",
    location: "West Loop rooftop",
    category: "Social Activities",
    online: false,
    org: "Chicago Connects",
    grad: "linear-gradient(135deg,#1e3a8a,#60a5fa)",
    emoji: "🌇",
    img: u("1494522855154-9297ac14b55f"),
  },
  {
    title: "Brooklyn Beginners Yoga in the Park",
    description:
      "A gentle all-levels flow on the grass. Bring a mat or a towel; the first class is always free.",
    city: "New York, NY",
    location: "Prospect Park, Long Meadow",
    category: "Health and Wellbeing",
    online: false,
    org: "Park Slope Wellness",
    grad: "linear-gradient(135deg,#16a34a,#86efac)",
    emoji: "🧘",
    img: u("1506126613408-eca07ce68773"),
  },
];
