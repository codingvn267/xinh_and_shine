import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./auth";

export const createService = mutation({
  args: {
    category: v.union(v.literal("hair"), v.literal("makeup")),
    nameEn: v.string(),
    nameVi: v.string(),
    descriptionEn: v.optional(v.string()),
    descriptionVi: v.optional(v.string()),
    price: v.number(),
    durationMinutes: v.number(),
    imageUrl: v.optional(v.string()),
    sortOrder: v.number(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    return await ctx.db.insert("services", { ...args, isActive: true });
  },
});

export const updateService = mutation({
  args: {
    id: v.id("services"),
    nameEn: v.optional(v.string()),
    nameVi: v.optional(v.string()),
    descriptionEn: v.optional(v.string()),
    descriptionVi: v.optional(v.string()),
    price: v.optional(v.number()),
    durationMinutes: v.optional(v.number()),
    imageUrl: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
    sortOrder: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const { id, ...fields } = args;
    const updates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined) updates[key] = value;
    }
    await ctx.db.patch(id, updates);
  },
});

export const createTeamMember = mutation({
  args: {
    name: v.string(),
    roleEn: v.string(),
    roleVi: v.string(),
    bioEn: v.optional(v.string()),
    bioVi: v.optional(v.string()),
    photoUrl: v.optional(v.string()),
    yearsExperience: v.number(),
    specialties: v.array(v.string()),
    sortOrder: v.number(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    return await ctx.db.insert("team", { ...args, isActive: true });
  },
});

export const updateTeamMember = mutation({
  args: {
    id: v.id("team"),
    name: v.optional(v.string()),
    roleEn: v.optional(v.string()),
    roleVi: v.optional(v.string()),
    bioEn: v.optional(v.string()),
    bioVi: v.optional(v.string()),
    photoUrl: v.optional(v.string()),
    yearsExperience: v.optional(v.number()),
    specialties: v.optional(v.array(v.string())),
    isActive: v.optional(v.boolean()),
    sortOrder: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const { id, ...fields } = args;
    const updates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined) updates[key] = value;
    }
    await ctx.db.patch(id, updates);
  },
});
