import { query, mutation } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import { v } from "convex/values";
import { requireAuth, requireStaffOrAdmin } from "./auth";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

function validateDateTime(date: string, time: string) {
  if (!DATE_RE.test(date)) throw new Error("Invalid date format (expected YYYY-MM-DD)");
  if (!TIME_RE.test(time)) throw new Error("Invalid time format (expected HH:MM)");
  const parsed = new Date(`${date}T${time}:00`);
  if (isNaN(parsed.getTime())) throw new Error("Invalid date/time");
  if (parsed.getTime() < Date.now() - 60_000) throw new Error("Cannot book in the past");
}

async function checkOverlap(
  ctx: MutationCtx,
  stylistId: string | undefined,
  date: string,
  time: string,
  excludeId?: string
) {
  if (!stylistId) return;
  const existing = await ctx.db
    .query("bookings")
    .withIndex("by_stylist", (q) => q.eq("stylistId", stylistId as never).eq("date", date))
    .collect();
  const conflict = existing.find(
    (b) =>
      b.time === time &&
      b._id !== excludeId &&
      b.status !== "cancelled" &&
      b.status !== "no-show"
  );
  if (conflict) throw new Error(`Time slot ${time} on ${date} is already booked for this stylist`);
}

async function logAudit(
  ctx: MutationCtx,
  entity: string,
  entityId: string,
  action: string,
  details: Record<string, unknown>,
  actor?: { clerkId?: string; name?: string }
) {
  await ctx.db.insert("auditLog", {
    entity,
    entityId,
    action,
    details: JSON.stringify(details),
    actorId: actor?.clerkId,
    actorName: actor?.name,
    createdAt: Date.now(),
  });
}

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
    validateDateTime(args.date, args.time);
    await checkOverlap(ctx, args.stylistId, args.date, args.time);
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
    cancellationReason: v.optional(
      v.union(
        v.literal("cancelled_by_client"),
        v.literal("cancelled_by_salon"),
        v.literal("no_show")
      )
    ),
  },
  handler: async (ctx, args) => {
    const user = await requireStaffOrAdmin(ctx);
    const booking = await ctx.db.get(args.id);
    if (!booking) throw new Error("Booking not found");
    const prevStatus = booking.status;

    const patch: Record<string, unknown> = { status: args.status };
    if (args.status === "cancelled" || args.status === "no-show") {
      patch.cancellationReason =
        args.cancellationReason ??
        (args.status === "no-show" ? "no_show" : "cancelled_by_salon");
      patch.cancelledAt = Date.now();
    }
    await ctx.db.patch(args.id, patch);

    await logAudit(ctx, "bookings", args.id, "status_changed", {
      from: prevStatus,
      to: args.status,
      reason: patch.cancellationReason,
    }, user);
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

    validateDateTime(args.date, args.time);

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
    // Already confirmed — idempotent, skip side effects
    if (booking.paymentStatus === "paid") return null;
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

// List bookings within a date range (for digest / CSV export)
export const listByDateRange = query({
  args: {
    startDate: v.string(),
    endDate: v.string(),
    status: v.optional(v.string()),
    stylistName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireStaffOrAdmin(ctx);
    let bookings = await ctx.db.query("bookings").collect();
    bookings = bookings.filter(
      (b) => b.date >= args.startDate && b.date <= args.endDate
    );
    if (args.status) bookings = bookings.filter((b) => b.status === args.status);
    if (args.stylistName)
      bookings = bookings.filter((b) => b.stylistName === args.stylistName);
    return bookings.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  },
});

// Get audit log for a booking
export const getAuditLog = query({
  args: { bookingId: v.string() },
  handler: async (ctx, args) => {
    await requireStaffOrAdmin(ctx);
    return await ctx.db
      .query("auditLog")
      .withIndex("by_entity", (q) =>
        q.eq("entity", "bookings").eq("entityId", args.bookingId)
      )
      .order("desc")
      .take(50);
  },
});

// Get bookings for a date (used by cron digest — auth at API route level via CRON_SECRET)
export const listByDate = query({
  args: { date: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("bookings")
      .withIndex("by_date", (q) => q.eq("date", args.date))
      .collect();
  },
});

// Mark a booking's reminder as sent (called by cron — no user auth, protected by CRON_SECRET at API level)
export const markReminderSent = mutation({
  args: { id: v.id("bookings") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { reminderSent: true });
  },
});
