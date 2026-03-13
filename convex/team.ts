import { query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: { activeOnly: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    let members = await ctx.db.query("team").collect();
    if (args.activeOnly !== false) {
      members = members.filter((m) => m.isActive);
    }
    return members.sort((a, b) => a.sortOrder - b.sortOrder);
  },
});

export const getById = query({
  args: { id: v.id("team") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});
