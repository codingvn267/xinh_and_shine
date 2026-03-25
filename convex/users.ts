import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin, requireAuth, requireStaffOrAdmin } from "./auth";

import { getCurrentUser } from "./auth";

// Returns the current signed-in user (with email fallback for clerkId mismatch).
export const me = query({
  args: {},
  handler: async (ctx) => {
    return await getCurrentUser(ctx);
  },
});

export const getByClerkId = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null; // Auth not ready yet — don't crash the page

    if (identity.subject !== args.clerkId) {
      // Viewing someone else's data — require staff/admin
      await requireStaffOrAdmin(ctx);
    }
    const users = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
      .collect();
    return users[0] ?? null;
  },
});

export const list = query({
  args: { role: v.optional(v.string()) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    if (args.role) {
      return await ctx.db
        .query("users")
        .withIndex("by_role", (q) => q.eq("role", args.role as "customer" | "staff" | "admin"))
        .collect();
    }
    return await ctx.db.query("users").collect();
  },
});

export const upsert = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    phone: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await requireAuth(ctx);
    if (identity.subject !== args.clerkId) {
      throw new Error("Unauthorized: clerkId mismatch");
    }

    const normalizedEmail = args.email.toLowerCase();

    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        email: normalizedEmail,
        name: args.name,
        phone: args.phone,
        avatarUrl: args.avatarUrl,
      });
      return existing._id;
    }

    // Re-link when an older record exists by email but with stale clerkId.
    const byEmail = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", normalizedEmail))
      .first();
    if (byEmail) {
      await ctx.db.patch(byEmail._id, {
        clerkId: args.clerkId,
        email: normalizedEmail,
        name: args.name,
        phone: args.phone,
        avatarUrl: args.avatarUrl,
      });
      return byEmail._id;
    }

    return await ctx.db.insert("users", {
      clerkId: args.clerkId,
      email: normalizedEmail,
      name: args.name,
      phone: args.phone,
      avatarUrl: args.avatarUrl,
      role: "customer",
      preferredLang: undefined,
      notes: undefined,
      totalVisits: 0,
      lastVisitAt: undefined,
      createdAt: Date.now(),
    });
  },
});

export const updateRole = mutation({
  args: {
    id: v.id("users"),
    role: v.union(v.literal("customer"), v.literal("staff"), v.literal("admin")),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.patch(args.id, { role: args.role });
  },
});

export const updateNotes = mutation({
  args: { id: v.id("users"), notes: v.string() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.patch(args.id, { notes: args.notes });
  },
});

export const recordVisit = mutation({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
      .first();
    if (user) {
      await ctx.db.patch(user._id, {
        totalVisits: user.totalVisits + 1,
        lastVisitAt: Date.now(),
      });
    }
  },
});

// Bootstrap: promote user to admin by email. Run from Dashboard once.
// No auth — can't require admin to create the first admin (chicken-and-egg).
export const bootstrapAdmin = mutation({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const normalizedEmail = args.email.trim().toLowerCase();
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", normalizedEmail))
      .first();
    if (!user) throw new Error(`No user found with email: ${normalizedEmail}`);
    await ctx.db.patch(user._id, { role: "admin" });
    return `User ${normalizedEmail} promoted to admin`;
  },
});

// Temporary debug query — no auth. Remove after debugging.
export const debugLookup = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email.toLowerCase()))
      .first();
    if (!user) return { found: false };
    return {
      found: true,
      clerkId: user.clerkId,
      email: user.email,
      role: user.role,
      name: user.name,
    };
  },
});
