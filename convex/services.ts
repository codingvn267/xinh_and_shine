import { query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: { category: v.optional(v.string()), activeOnly: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    let services;
    if (args.category) {
      services = await ctx.db
        .query("services")
        .withIndex("by_category", (q) =>
          q.eq("category", args.category as "hair" | "makeup").eq("isActive", true)
        )
        .collect();
    } else if (args.activeOnly !== false) {
      services = await ctx.db.query("services").collect();
      services = services.filter((s) => s.isActive);
    } else {
      services = await ctx.db.query("services").collect();
    }
    return services.sort((a, b) => a.sortOrder - b.sortOrder);
  },
});

export const getById = query({
  args: { id: v.id("services") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});
