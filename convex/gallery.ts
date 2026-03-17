import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./auth";

export const list = query({
  args: { category: v.optional(v.string()), featuredOnly: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    if (args.category) {
      return await ctx.db
        .query("gallery")
        .withIndex("by_category", (q) =>
          q.eq("category", args.category as "hair" | "makeup")
        )
        .order("desc")
        .collect();
    }
    let items = await ctx.db.query("gallery").order("desc").collect();
    if (args.featuredOnly) {
      items = items.filter((i) => i.isFeatured);
    }
    return items;
  },
});

export const add = mutation({
  args: {
    category: v.union(v.literal("hair"), v.literal("makeup")),
    titleEn: v.optional(v.string()),
    titleVi: v.optional(v.string()),
    beforeImageUrl: v.optional(v.string()),
    afterImageUrl: v.string(),
    stylistId: v.optional(v.id("team")),
    isFeatured: v.boolean(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    return await ctx.db.insert("gallery", {
      ...args,
      createdAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { id: v.id("gallery") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.delete(args.id);
  },
});
