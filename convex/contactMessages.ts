import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: { unreadOnly: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    if (args.unreadOnly) {
      return await ctx.db
        .query("contactMessages")
        .withIndex("by_read", (q) => q.eq("isRead", false))
        .order("desc")
        .collect();
    }
    return await ctx.db.query("contactMessages").order("desc").take(100);
  },
});

export const send = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("contactMessages", {
      ...args,
      isRead: false,
      createdAt: Date.now(),
    });
  },
});

export const markRead = mutation({
  args: { id: v.id("contactMessages") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { isRead: true });
  },
});
