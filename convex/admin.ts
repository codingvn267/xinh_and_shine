import { mutation, internalMutation } from "./_generated/server";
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

// Replaces ALL services with a fresh list. Run from the Convex dashboard after updating seed.ts.
// internalMutation: NOT callable from the public client — dashboard/server only.
export const replaceAllServices = internalMutation({
  args: {},
  handler: async (ctx) => {

    // Delete all existing services
    const existing = await ctx.db.query("services").collect();
    for (const svc of existing) {
      await ctx.db.delete(svc._id);
    }

    const services: Array<{
      category: "hair" | "makeup";
      nameEn: string;
      nameVi: string;
      descriptionEn: string;
      price: number;
      durationMinutes: number;
      sortOrder: number;
    }> = [
      // --- CUT & FINISH ---
      { category: "hair", nameEn: "Women's Cut", nameVi: "Cắt tóc nữ", descriptionEn: "Precision cut with wash and blow-dry styling", price: 4000, durationMinutes: 60, sortOrder: 1 },
      { category: "hair", nameEn: "Men's Cut", nameVi: "Cắt tóc nam", descriptionEn: "Classic or modern cut with hot towel finish", price: 3000, durationMinutes: 30, sortOrder: 2 },
      // --- COLOR SERVICES ---
      { category: "hair", nameEn: "Partial Highlights", nameVi: "Nhuộm highlight một phần", descriptionEn: "Foil highlights on top and crown for a sun-kissed look", price: 18000, durationMinutes: 120, sortOrder: 3 },
      { category: "hair", nameEn: "Full Highlights", nameVi: "Nhuộm highlight toàn bộ", descriptionEn: "Full head foil highlights for maximum dimension", price: 25000, durationMinutes: 180, sortOrder: 4 },
      { category: "hair", nameEn: "Balayage", nameVi: "Nhuộm Balayage", descriptionEn: "Hand-painted color for a natural, seamless gradient", price: 25000, durationMinutes: 180, sortOrder: 5 },
      { category: "hair", nameEn: "Solid Color (No Bleach)", nameVi: "Nhuộm một màu (không tẩy)", descriptionEn: "Full head single-process color, no bleach required", price: 12000, durationMinutes: 90, sortOrder: 6 },
      { category: "hair", nameEn: "Touch Up Root (Color)", nameVi: "Nhuộm chân tóc", descriptionEn: "Root touch-up to blend regrowth with existing color", price: 8000, durationMinutes: 60, sortOrder: 7 },
      { category: "hair", nameEn: "Color Correction", nameVi: "Sửa màu tóc", descriptionEn: "Add-on service to correct uneven or unwanted color", price: 5000, durationMinutes: 30, sortOrder: 8 },
      // --- PERM SERVICES ---
      { category: "hair", nameEn: "Permanent Straight", nameVi: "Duỗi thẳng vĩnh viễn", descriptionEn: "Long-lasting chemical straightening treatment", price: 25000, durationMinutes: 180, sortOrder: 9 },
      { category: "hair", nameEn: "Touch Up Root (Perm Straight)", nameVi: "Duỗi chân tóc", descriptionEn: "Root touch-up for previously straightened hair", price: 20000, durationMinutes: 120, sortOrder: 10 },
      { category: "hair", nameEn: "Women's Perm", nameVi: "Uốn tóc nữ", descriptionEn: "Classic or beach-wave perm for lasting curls", price: 10000, durationMinutes: 120, sortOrder: 11 },
      { category: "hair", nameEn: "Men's Perm", nameVi: "Uốn tóc nam", descriptionEn: "Textured perm for volume and natural-looking waves", price: 6000, durationMinutes: 60, sortOrder: 12 },
      { category: "hair", nameEn: "Keratin Treatment", nameVi: "Phục hồi Keratin", descriptionEn: "Smoothing treatment for frizz-free hair up to 3 months", price: 15000, durationMinutes: 120, sortOrder: 13 },
      // --- MAKEUP ---
      { category: "makeup", nameEn: "Bridal Makeup", nameVi: "Trang điểm cô dâu", descriptionEn: "Long-lasting bridal look with trial included", price: 15000, durationMinutes: 90, sortOrder: 20 },
      { category: "makeup", nameEn: "Special Event Makeup", nameVi: "Trang điểm sự kiện", descriptionEn: "Glamorous makeup for prom, gala, or photoshoots", price: 7500, durationMinutes: 60, sortOrder: 21 },
    ];

    for (const svc of services) {
      await ctx.db.insert("services", {
        category: svc.category,
        nameEn: svc.nameEn,
        nameVi: svc.nameVi,
        descriptionEn: svc.descriptionEn,
        descriptionVi: undefined,
        price: svc.price,
        durationMinutes: svc.durationMinutes,
        imageUrl: undefined,
        isActive: true,
        sortOrder: svc.sortOrder,
      });
    }

    return `Replaced all services: ${services.length} inserted`;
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
