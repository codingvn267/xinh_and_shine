import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireStaffOrAdmin } from "./auth";

export const getByCode = query({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    await requireStaffOrAdmin(ctx);
    const cards = await ctx.db
      .query("giftCards")
      .withIndex("by_code", (q) => q.eq("code", args.code))
      .collect();
    return cards[0] ?? null;
  },
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireStaffOrAdmin(ctx);
    return await ctx.db.query("giftCards").order("desc").take(100);
  },
});

export const create = mutation({
  args: {
    amount: v.number(),
    recipientName: v.string(),
    recipientEmail: v.string(),
    senderName: v.optional(v.string()),
    message: v.optional(v.string()),
    stripePaymentId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireStaffOrAdmin(ctx);
    const code = generateCode();
    const oneYear = 365 * 24 * 60 * 60 * 1000;
    return await ctx.db.insert("giftCards", {
      code,
      amount: args.amount,
      balance: args.amount,
      recipientName: args.recipientName,
      recipientEmail: args.recipientEmail,
      senderName: args.senderName,
      message: args.message,
      stripePaymentId: args.stripePaymentId,
      isRedeemed: false,
      createdAt: Date.now(),
      expiresAt: Date.now() + oneYear,
    });
  },
});

export const createFromWebhook = mutation({
  args: {
    webhookToken: v.string(),
    stripePaymentId: v.string(),
    amount: v.number(),
    recipientName: v.string(),
    recipientEmail: v.string(),
    senderName: v.optional(v.string()),
    message: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const expected = process.env.INTERNAL_WEBHOOK_TOKEN;
    if (!expected || args.webhookToken !== expected) {
      throw new Error("Unauthorized webhook mutation");
    }

    const existing = await ctx.db
      .query("giftCards")
      .filter((q) => q.eq(q.field("stripePaymentId"), args.stripePaymentId))
      .first();
    if (existing) return { id: existing._id, code: existing.code, alreadyExisted: true };

    const code = generateCode();
    const oneYear = 365 * 24 * 60 * 60 * 1000;
    const id = await ctx.db.insert("giftCards", {
      code,
      amount: args.amount,
      balance: args.amount,
      recipientName: args.recipientName,
      recipientEmail: args.recipientEmail,
      senderName: args.senderName,
      message: args.message,
      stripePaymentId: args.stripePaymentId,
      isRedeemed: false,
      createdAt: Date.now(),
      expiresAt: Date.now() + oneYear,
    });
    return { id, code, alreadyExisted: false };
  },
});

function generateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let code = "XS-";
  for (let i = 0; i < 8; i++) {
    code += chars[bytes[i] % chars.length];
  }
  return code;
}

export const redeem = mutation({
  args: { code: v.string(), amount: v.number() },
  handler: async (ctx, args) => {
    await requireStaffOrAdmin(ctx);
    const cards = await ctx.db
      .query("giftCards")
      .withIndex("by_code", (q) => q.eq("code", args.code))
      .collect();
    const card = cards[0];
    if (!card) throw new Error("Gift card not found");
    if (card.balance < args.amount) throw new Error("Insufficient balance");
    if (card.expiresAt < Date.now()) throw new Error("Gift card expired");

    const newBalance = card.balance - args.amount;
    await ctx.db.patch(card._id, {
      balance: newBalance,
      isRedeemed: newBalance === 0,
    });
  },
});
