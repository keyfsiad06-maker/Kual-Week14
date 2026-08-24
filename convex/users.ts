import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Returns the currently signed-in user's record, or null when signed out.
export const currentUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    return await ctx.db.get("users", userId);
  },
});

/**
 * Lets someone rename themselves on the My Profile page.
 *
 * Note there is no `userId` argument — the row being edited is always the one
 * belonging to the caller's session. If the id came from the client, anyone
 * could rename anyone.
 */
export const updateProfile = mutation({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      throw new Error("You need to be signed in to edit your profile.");
    }

    const name = args.name.trim();
    if (name.length === 0) throw new Error("Your name can't be empty.");
    if (name.length > 60) throw new Error("That name is too long.");

    await ctx.db.patch("users", userId, { name });
    return null;
  },
});
