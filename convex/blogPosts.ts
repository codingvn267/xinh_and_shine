import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: { publishedOnly: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    if (args.publishedOnly !== false) {
      return await ctx.db
        .query("blogPosts")
        .withIndex("by_published", (q) => q.eq("isPublished", true))
        .order("desc")
        .collect();
    }
    return await ctx.db.query("blogPosts").order("desc").collect();
  },
});

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const posts = await ctx.db
      .query("blogPosts")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .collect();
    return posts[0] ?? null;
  },
});

export const create = mutation({
  args: {
    slug: v.string(),
    titleEn: v.string(),
    titleVi: v.string(),
    excerptEn: v.string(),
    excerptVi: v.string(),
    contentEn: v.string(),
    contentVi: v.string(),
    coverImageUrl: v.optional(v.string()),
    category: v.string(),
    isPublished: v.boolean(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("blogPosts", {
      ...args,
      publishedAt: args.isPublished ? Date.now() : undefined,
      createdAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("blogPosts"),
    titleEn: v.optional(v.string()),
    titleVi: v.optional(v.string()),
    excerptEn: v.optional(v.string()),
    excerptVi: v.optional(v.string()),
    contentEn: v.optional(v.string()),
    contentVi: v.optional(v.string()),
    coverImageUrl: v.optional(v.string()),
    category: v.optional(v.string()),
    isPublished: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const updates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined) updates[key] = value;
    }
    if (args.isPublished) updates.publishedAt = Date.now();
    await ctx.db.patch(id, updates);
  },
});

export const remove = mutation({
  args: { id: v.id("blogPosts") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
