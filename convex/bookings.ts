import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireAuth, requireStaffOrAdmin } from "./auth";

export const dashboardStats = query({
  args: {},
  handler: async (ctx) => {
    await requireStaffOrAdmin(ctx);
    const all = await ctx.db.query("bookings").collect();
    const today = new Date().toISOString().slice(0, 10);
    const monthPrefix = today.slice(0, 7); // "2026-03"

    const todayBookings = all.filter((b) => b.date === today);
    const monthBookings = all.filter((b) => b.date.startsWith(monthPrefix));
    const completed = monthBookings.filter((b) => b.status === "completed" || b.status === "confirmed").length;
    const noShow = monthBookings.filter((b) => b.status === "no-show").length;
    const showRate = completed + noShow > 0 ? Math.round((completed / (completed + noShow)) * 100) : 0;
    const revenue = monthBookings
      .filter((b) => b.paymentStatus === "paid" && b.pricePaid)
      .reduce((sum, b) => sum + (b.pricePaid ?? 0), 0);

    return {
      todayCount: todayBookings.length,
      monthCount: monthBookings.length,
      showRate,
      monthRevenue: revenue,
    };
  },
});


export const list = query({
  args: {
    status: v.optional(v.string()),
    date: v.optional(v.string()),
    customerId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.customerId) {
      const identity = await requireAuth(ctx);
      const isSelf = identity.subject === args.customerId;
      if (!isSelf) {
        await requireStaffOrAdmin(ctx);
      }
      return await ctx.db
        .query("bookings")
        .withIndex("by_customer", (q) => q.eq("customerId", args.customerId))
        .order("desc")
        .collect();
    }

    await requireStaffOrAdmin(ctx);

    if (args.date) {
      const bookings = await ctx.db
        .query("bookings")
        .withIndex("by_date", (q) => q.eq("date", args.date!))
        .collect();
      return bookings;
    }
    return await ctx.db.query("bookings").order("desc").take(100);
  },
});

export const getById = query({
  args: { id: v.id("bookings") },
  handler: async (ctx, args) => {
    await requireStaffOrAdmin(ctx);
    return await ctx.db.get(args.id);
  },
});

export const create = mutation({
  args: {
    customerId: v.optional(v.string()),
    customerName: v.string(),
    customerPhone: v.string(),
    customerEmail: v.optional(v.string()),
    serviceId: v.id("services"),
    stylistId: v.optional(v.id("team")),
    date: v.string(),
    time: v.string(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireStaffOrAdmin(ctx);
    return await ctx.db.insert("bookings", {
      ...args,
      status: "pending",
      reminderSent: false,
      createdAt: Date.now(),
    });
  },
});

export const updateStatus = mutation({
  args: {
    id: v.id("bookings"),
    status: v.union(
      v.literal("pending_payment"),
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("completed"),
      v.literal("cancelled"),
      v.literal("no-show")
    ),
  },
  handler: async (ctx, args) => {
    await requireStaffOrAdmin(ctx);
    await ctx.db.patch(args.id, { status: args.status });
  },
});

// Creates a booking after Stripe checkout is initiated
export const createFromCheckout = mutation({
  args: {
    stripeSessionId: v.string(),
    customerName: v.string(),
    customerPhone: v.string(),
    customerEmail: v.optional(v.string()),
    serviceName: v.string(),
    stylistName: v.optional(v.string()),
    date: v.string(),
    time: v.string(),
    notes: v.optional(v.string()),
    pricePaid: v.number(),
  },
  handler: async (ctx, args) => {
    // Prevent duplicate bookings for same session
    const existing = await ctx.db
      .query("bookings")
      .filter((q) => q.eq(q.field("stripeSessionId"), args.stripeSessionId))
      .first();
    if (existing) return existing._id;

    return await ctx.db.insert("bookings", {
      ...args,
      status: "pending_payment",
      paymentStatus: "pending",
      reminderSent: false,
      createdAt: Date.now(),
    });
  },
});

// Called by webhook when Stripe payment succeeds
export const confirmPayment = mutation({
  args: {
    stripeSessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const booking = await ctx.db
      .query("bookings")
      .filter((q) => q.eq(q.field("stripeSessionId"), args.stripeSessionId))
      .first();
    if (!booking) return null;
    await ctx.db.patch(booking._id, {
      status: "confirmed",
      paymentStatus: "paid",
    });
    return booking._id;
  },
});

export const getByStripeSession = query({
  args: { stripeSessionId: v.string() },
  handler: async (ctx, args) => {
    await requireStaffOrAdmin(ctx);
    return await ctx.db
      .query("bookings")
      .filter((q) => q.eq(q.field("stripeSessionId"), args.stripeSessionId))
      .first();
  },
});
