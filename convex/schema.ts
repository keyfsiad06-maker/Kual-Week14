import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

// authTables provides `users`, `authAccounts`, `authSessions`, etc.
// Our own application tables live alongside them.
export default defineSchema({
  ...authTables,

  // One row per event. `attendeeCount` is denormalized (kept in sync by the
  // join/leave mutations) so listing pages never have to count rsvp rows.
  events: defineTable({
    title: v.string(),
    description: v.string(),
    // Human-readable date shown on cards, e.g. "Sun, Jul 19 · 6:00 PM".
    date: v.string(),
    // Milliseconds since epoch — used for sorting and for "upcoming" filters.
    startsAt: v.number(),
    city: v.string(),
    location: v.string(),
    category: v.string(),
    online: v.boolean(),
    // Display name of the hosting group ("Twin Cities Hiking Kulan").
    org: v.string(),
    // Card artwork: a CSS gradient + emoji fallback, plus an optional photo.
    grad: v.string(),
    emoji: v.string(),
    // An externally hosted photo URL…
    img: v.optional(v.string()),
    // …or a file the organizer uploaded, kept in Convex file storage. When both
    // are set the uploaded file wins; queries resolve it to a signed URL.
    imageId: v.optional(v.id("_storage")),
    price: v.string(),
    attendeeCount: v.number(),
    // Null for the seeded demo events; set for events a signed-in user creates.
    organizerId: v.optional(v.id("users")),
  })
    .index("by_organizer", ["organizerId"])
    .index("by_city", ["city"])
    .index("by_online", ["online"])
    .index("by_category", ["category"])
    .index("by_startsAt", ["startsAt"])
    .searchIndex("search_title", {
      searchField: "title",
      filterFields: ["city", "category", "online"],
    }),

  // One row per (event, user) pair — the "I'm going" records.
  rsvps: defineTable({
    eventId: v.id("events"),
    userId: v.id("users"),
  })
    .index("by_event", ["eventId"])
    .index("by_user", ["userId"])
    .index("by_event_and_user", ["eventId", "userId"]),
});
