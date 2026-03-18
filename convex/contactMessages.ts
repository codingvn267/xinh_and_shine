import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./auth";

export const list = query({
  args: { unreadOnly: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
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
    // Basic rate limit: max 5 messages from same email in last hour
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    const recent = await ctx.db
      .query("contactMessages")
      .order("desc")
      .filter((q) => q.and(
        q.eq(q.field("email"), args.email),
        q.gte(q.field("createdAt"), oneHourAgo)
      ))
      .collect();
    if (recent.length >= 5) {
      throw new Error("Too many messages. Please try again later.");
    }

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
    await requireAdmin(ctx);
    await ctx.db.patch(args.id, { isRead: true });
  },
});
