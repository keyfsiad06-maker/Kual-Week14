import { query, mutation } from "./_generated/server";
import type { QueryCtx, MutationCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// How many events any single listing query will return. Bounded on purpose —
// `.collect()` on a growing table is what makes an app slow later on.
const PAGE_SIZE = 50;

/**
 * Returns the signed-in user's id, or throws. Every mutation that writes on
 * behalf of a user goes through this — the client never passes its own userId,
 * because a client can lie about who it is.
 */
async function requireUserId(ctx: MutationCtx): Promise<Id<"users">> {
  const userId = await getAuthUserId(ctx);
  if (userId === null) {
    throw new Error("You need to be signed in to do that.");
  }
  return userId;
}

/**
 * Turns an uploaded file id into a URL the browser can actually load.
 * Events with an external `img` URL pass straight through.
 */
async function withImage(ctx: QueryCtx, event: Doc<"events">) {
  if (!event.imageId) return event;
  const url = await ctx.storage.getUrl(event.imageId);
  return { ...event, img: url ?? event.img };
}

/** Same, for a whole list. */
async function withImages(ctx: QueryCtx, events: Doc<"events">[]) {
  return await Promise.all(events.map((event) => withImage(ctx, event)));
}

/**
 * Adds the things the UI needs but the raw row doesn't have:
 * the organizer's display name, whether *you* joined, and whether you own it.
 */
async function decorate(ctx: QueryCtx, event: Doc<"events">) {
  const userId = await getAuthUserId(ctx);

  let organizerName: string | null = null;
  if (event.organizerId) {
    const organizer = await ctx.db.get("users", event.organizerId);
    organizerName = organizer?.name ?? organizer?.email ?? null;
  }

  let isJoined = false;
  if (userId !== null) {
    const rsvp = await ctx.db
      .query("rsvps")
      .withIndex("by_event_and_user", (q) =>
        q.eq("eventId", event._id).eq("userId", userId),
      )
      .unique();
    isJoined = rsvp !== null;
  }

  const isOrganizer =
    userId !== null && event.organizerId !== undefined && event.organizerId === userId;

  return { ...event, organizerName, isJoined, isOrganizer };
}

/* ------------------------------------------------------------------ */
/* Reading events                                                      */
/* ------------------------------------------------------------------ */

/**
 * The main listing query. Every filter is optional, so one function backs the
 * home page, the online section, and the city pages.
 */
export const list = query({
  args: {
    online: v.optional(v.boolean()),
    city: v.optional(v.string()),
    category: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = Math.min(args.limit ?? PAGE_SIZE, PAGE_SIZE);

    // Pick the narrowest index the arguments allow, so we scan as few rows as
    // possible instead of reading the whole table and filtering in JS.
    let rows: Doc<"events">[];
    if (args.city !== undefined) {
      rows = await ctx.db
        .query("events")
        .withIndex("by_city", (q) => q.eq("city", args.city!))
        .take(limit);
    } else if (args.category !== undefined) {
      rows = await ctx.db
        .query("events")
        .withIndex("by_category", (q) => q.eq("category", args.category!))
        .take(limit);
    } else if (args.online !== undefined) {
      rows = await ctx.db
        .query("events")
        .withIndex("by_online", (q) => q.eq("online", args.online!))
        .take(limit);
    } else {
      rows = await ctx.db.query("events").withIndex("by_startsAt").take(limit);
    }

    // Any filter that the chosen index didn't already cover.
    const filtered = rows.filter((row) => {
      if (args.online !== undefined && row.online !== args.online) return false;
      if (args.city !== undefined && row.city !== args.city) return false;
      if (args.category !== undefined && row.category !== args.category) {
        return false;
      }
      return true;
    });

    return await withImages(ctx, filtered.sort((a, b) => a.startsAt - b.startsAt));
  },
});

/**
 * One event by id, with organizer name and your join status.
 *
 * Takes a plain string rather than v.id("events") on purpose: the id arrives
 * from the URL, where a visitor can type anything. `normalizeId` returns null
 * for a malformed id instead of throwing, so a bad link shows a friendly
 * "not found" page rather than a crash.
 */
export const get = query({
  args: { eventId: v.string() },
  handler: async (ctx, args) => {
    const id = ctx.db.normalizeId("events", args.eventId);
    if (id === null) return null;

    const event = await ctx.db.get("events", id);
    if (event === null) return null;

    return await decorate(ctx, await withImage(ctx, event));
  },
});

/**
 * Full-text search over event titles, optionally narrowed to one city.
 * An empty search term falls back to the plain listing.
 */
export const search = query({
  args: {
    query: v.string(),
    city: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const term = args.query.trim();
    const city = args.city?.trim();

    if (term === "") {
      const rows = city
        ? await ctx.db
            .query("events")
            .withIndex("by_city", (q) => q.eq("city", city))
            .take(PAGE_SIZE)
        : await ctx.db.query("events").withIndex("by_startsAt").take(PAGE_SIZE);
      return await withImages(ctx, rows);
    }

    const hits = await ctx.db
      .query("events")
      .withSearchIndex("search_title", (q) => {
        const search = q.search("title", term);
        return city ? search.eq("city", city) : search;
      })
      .take(PAGE_SIZE);
    return await withImages(ctx, hits);
  },
});

/** Distinct cities that currently have events, for the location filter. */
export const cities = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("events").withIndex("by_city").take(200);
    const counts = new Map<string, number>();
    for (const row of rows) {
      counts.set(row.city, (counts.get(row.city) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => b.count - a.count);
  },
});

/** Events the signed-in user is hosting. Empty array when signed out. */
export const myEvents = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];

    const rows = await ctx.db
      .query("events")
      .withIndex("by_organizer", (q) => q.eq("organizerId", userId))
      .take(PAGE_SIZE);
    return await withImages(ctx, rows);
  },
});

/** Events the signed-in user has joined. Empty array when signed out. */
export const joinedEvents = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];

    const rsvps = await ctx.db
      .query("rsvps")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .take(PAGE_SIZE);

    const events = await Promise.all(
      rsvps.map((rsvp) => ctx.db.get("events", rsvp.eventId)),
    );

    // An event could have been deleted after someone joined it.
    const found = events
      .filter((event): event is Doc<"events"> => event !== null)
      .sort((a, b) => a.startsAt - b.startsAt);
    return await withImages(ctx, found);
  },
});

/**
 * The people who registered for one event — visible ONLY to its organizer.
 *
 * The check is on the server, not in the UI. Hiding a list in React hides it
 * from the eye but not from the network tab; returning `null` here means the
 * data never leaves the database for anyone but the host.
 *
 * Returns `null` when you're not the organizer (or the event doesn't exist),
 * and an array — possibly empty — when you are.
 */
export const attendees = query({
  args: { eventId: v.string() },
  handler: async (ctx, args) => {
    const id = ctx.db.normalizeId("events", args.eventId);
    if (id === null) return null;

    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;

    const event = await ctx.db.get("events", id);
    if (event === null) return null;
    if (event.organizerId !== userId) return null;

    const rsvps = await ctx.db
      .query("rsvps")
      .withIndex("by_event", (q) => q.eq("eventId", id))
      .take(200);

    const people = await Promise.all(
      rsvps.map(async (rsvp) => {
        const user = await ctx.db.get("users", rsvp.userId);
        return {
          rsvpId: rsvp._id,
          name: user?.name ?? null,
          email: user?.email ?? null,
          joinedAt: rsvp._creationTime,
        };
      }),
    );

    return people.sort((a, b) => a.joinedAt - b.joinedAt);
  },
});

/**
 * Everything the My Events page needs in one round trip: the events you host,
 * each with the people who registered. Saves firing one query per card.
 */
export const myEventsWithAttendees = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];

    const events = await ctx.db
      .query("events")
      .withIndex("by_organizer", (q) => q.eq("organizerId", userId))
      .take(PAGE_SIZE);

    return await Promise.all(
      events.map(async (event) => {
        const rsvps = await ctx.db
          .query("rsvps")
          .withIndex("by_event", (q) => q.eq("eventId", event._id))
          .take(50);

        const people = await Promise.all(
          rsvps.map(async (rsvp) => {
            const user = await ctx.db.get("users", rsvp.userId);
            return {
              rsvpId: rsvp._id,
              name: user?.name ?? null,
              email: user?.email ?? null,
              joinedAt: rsvp._creationTime,
            };
          }),
        );

        const withUrl = await withImage(ctx, event);
        return {
          ...withUrl,
          attendees: people.sort((a, b) => a.joinedAt - b.joinedAt),
        };
      }),
    );
  },
});

/* ------------------------------------------------------------------ */
/* Writing events                                                      */
/* ------------------------------------------------------------------ */

/**
 * Hands the browser a one-time URL it can POST an image file to.
 * Sign-in required, so anonymous visitors can't fill up your storage.
 */
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireUserId(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

/** Creates an event owned by the signed-in user. */
export const create = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    startsAt: v.number(),
    city: v.string(),
    location: v.string(),
    category: v.string(),
    online: v.boolean(),
    price: v.optional(v.string()),
    img: v.optional(v.string()),
    imageId: v.optional(v.id("_storage")),
    emoji: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);

    const title = args.title.trim();
    if (title === "") throw new Error("Give your event a title.");
    if (args.startsAt < Date.now() - 60 * 60 * 1000) {
      throw new Error("Pick a start time in the future.");
    }

    const user = await ctx.db.get("users", userId);
    const hostName = user?.name || user?.email || "A Kulan member";

    const eventId = await ctx.db.insert("events", {
      title,
      description: args.description.trim(),
      date: formatDate(args.startsAt),
      startsAt: args.startsAt,
      city: args.online ? "Online" : args.city.trim() || "Somewhere",
      location: args.online ? "Online event" : args.location.trim(),
      category: args.category,
      online: args.online,
      org: hostName,
      grad: gradientFor(title),
      emoji: args.emoji?.trim() || "🎈",
      img: args.img?.trim() || undefined,
      imageId: args.imageId,
      price: args.price?.trim() || "Free",
      attendeeCount: 1, // the host counts as the first attendee
      organizerId: userId,
    });

    // The host is automatically going to their own event.
    await ctx.db.insert("rsvps", { eventId, userId });

    return eventId;
  },
});

/** Registers the signed-in user for an event. Safe to call twice. */
export const join = mutation({
  args: { eventId: v.id("events") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);

    const event = await ctx.db.get("events", args.eventId);
    if (event === null) throw new Error("That event no longer exists.");

    const existing = await ctx.db
      .query("rsvps")
      .withIndex("by_event_and_user", (q) =>
        q.eq("eventId", args.eventId).eq("userId", userId),
      )
      .unique();

    // Already going — do nothing rather than double-count.
    if (existing !== null) return { joined: true };

    await ctx.db.insert("rsvps", { eventId: args.eventId, userId });
    await ctx.db.patch("events", args.eventId, {
      attendeeCount: event.attendeeCount + 1,
    });

    return { joined: true };
  },
});

/** Cancels the signed-in user's registration. Safe to call twice. */
export const leave = mutation({
  args: { eventId: v.id("events") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);

    const event = await ctx.db.get("events", args.eventId);
    if (event === null) throw new Error("That event no longer exists.");

    const existing = await ctx.db
      .query("rsvps")
      .withIndex("by_event_and_user", (q) =>
        q.eq("eventId", args.eventId).eq("userId", userId),
      )
      .unique();

    if (existing === null) return { joined: false };

    await ctx.db.delete("rsvps", existing._id);
    await ctx.db.patch("events", args.eventId, {
      // Never let the counter drift below zero.
      attendeeCount: Math.max(0, event.attendeeCount - 1),
    });

    return { joined: false };
  },
});

/** Deletes an event — only the person who created it may do this. */
export const remove = mutation({
  args: { eventId: v.id("events") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);

    const event = await ctx.db.get("events", args.eventId);
    if (event === null) return null;
    if (event.organizerId !== userId) {
      throw new Error("Only the organizer can delete this event.");
    }

    // Clear the rsvp rows first so no orphans are left behind.
    const rsvps = await ctx.db
      .query("rsvps")
      .withIndex("by_event", (q) => q.eq("eventId", args.eventId))
      .take(200);
    for (const rsvp of rsvps) {
      await ctx.db.delete("rsvps", rsvp._id);
    }

    // Don't leave the uploaded image orphaned in file storage.
    if (event.imageId) {
      await ctx.storage.delete(event.imageId);
    }

    await ctx.db.delete("events", args.eventId);
    return null;
  },
});

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

function formatDate(ms: number): string {
  return new Date(ms).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

const GRADIENTS = [
  "linear-gradient(135deg,#3a6b4f,#8bbf6a)",
  "linear-gradient(135deg,#1f2937,#4b5563)",
  "linear-gradient(135deg,#5b7cc4,#a8c0e8)",
  "linear-gradient(135deg,#b45309,#f59e0b)",
  "linear-gradient(135deg,#be123c,#fb7185)",
  "linear-gradient(135deg,#0e7490,#22d3ee)",
  "linear-gradient(135deg,#7c3aed,#c4b5fd)",
];

/** Deterministic gradient so the same title always gets the same colors. */
function gradientFor(title: string): string {
  let hash = 0;
  for (const char of title) hash = (hash + char.charCodeAt(0)) % 997;
  return GRADIENTS[hash % GRADIENTS.length];
}
