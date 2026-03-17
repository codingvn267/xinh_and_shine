import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./auth";

export const list = query({
  args: { approvedOnly: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    if (args.approvedOnly !== false) {
      return await ctx.db
        .query("testimonials")
        .withIndex("by_approved", (q) => q.eq("isApproved", true))
        .order("desc")
        .collect();
    }
    return await ctx.db.query("testimonials").order("desc").collect();
  },
});

export const create = mutation({
  args: {
    customerName: v.string(),
    rating: v.number(),
    textEn: v.string(),
    textVi: v.optional(v.string()),
    source: v.union(
      v.literal("google"),
      v.literal("manual"),
      v.literal("facebook")
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("testimonials", {
      ...args,
      isApproved: false,
      createdAt: Date.now(),
    });
  },
});

export const approve = mutation({
  args: { id: v.id("testimonials"), isApproved: v.boolean() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.patch(args.id, { isApproved: args.isApproved });
  },
});
