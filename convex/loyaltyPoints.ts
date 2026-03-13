import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getByCustomer = query({
  args: { customerId: v.string() },
  handler: async (ctx, args) => {
    const entries = await ctx.db
      .query("loyaltyPoints")
      .withIndex("by_customer", (q) => q.eq("customerId", args.customerId))
      .order("desc")
      .collect();
    const total = entries.reduce((sum, e) => sum + e.points, 0);
    return { total, history: entries };
  },
});

export const add = mutation({
  args: {
    customerId: v.string(),
    points: v.number(),
    reason: v.string(),
    bookingId: v.optional(v.id("bookings")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("loyaltyPoints", {
      ...args,
      createdAt: Date.now(),
    });
  },
});
