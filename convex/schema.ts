import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // ===== Users / Customers =====
  users: defineTable({
    clerkId: v.string(), // Clerk user ID (from auth)
    email: v.string(),
    name: v.string(),
    phone: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    role: v.union(v.literal("customer"), v.literal("staff"), v.literal("admin")),
    preferredLang: v.optional(v.union(v.literal("en"), v.literal("vi"))),
    notes: v.optional(v.string()), // internal notes from admin (e.g. "prefers balayage")
    totalVisits: v.number(),
    lastVisitAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_clerkId", ["clerkId"])
    .index("by_email", ["email"])
    .index("by_role", ["role"]),

  // ===== Services =====
  services: defineTable({
    category: v.union(v.literal("hair"), v.literal("makeup")),
    nameEn: v.string(),
    nameVi: v.string(),
    descriptionEn: v.optional(v.string()),
    descriptionVi: v.optional(v.string()),
    price: v.number(), // USD cents (e.g. 3500 = $35.00)
    durationMinutes: v.number(),
    imageUrl: v.optional(v.string()),
    isActive: v.boolean(),
    sortOrder: v.number(),
  }).index("by_category", ["category", "isActive"]),

  // ===== Team Members =====
  team: defineTable({
    name: v.string(),
    roleEn: v.string(),
    roleVi: v.string(),
    bioEn: v.optional(v.string()),
    bioVi: v.optional(v.string()),
    photoUrl: v.optional(v.string()),
    yearsExperience: v.number(),
    specialties: v.array(v.string()),
    isActive: v.boolean(),
    sortOrder: v.number(),
  }),

  // ===== Bookings =====
  bookings: defineTable({
    customerId: v.optional(v.string()), // Clerk user ID
    customerName: v.string(),
    customerPhone: v.string(),
    customerEmail: v.optional(v.string()),
    serviceId: v.optional(v.id("services")),
    serviceName: v.optional(v.string()), // used for checkout-created bookings
    stylistId: v.optional(v.id("team")),
    stylistName: v.optional(v.string()),
    date: v.string(), // ISO date: "2026-03-13"
    time: v.string(), // "10:00"
    notes: v.optional(v.string()),
    status: v.union(
      v.literal("pending_payment"),
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("completed"),
      v.literal("cancelled"),
      v.literal("no-show")
    ),
    // --- Cancellation ---
    cancellationReason: v.optional(
      v.union(
        v.literal("cancelled_by_client"),
        v.literal("cancelled_by_salon"),
        v.literal("no_show")
      )
    ),
    cancelledAt: v.optional(v.number()),
    reminderSent: v.boolean(),
    createdAt: v.number(),
    // --- Payment ---
    stripeSessionId: v.optional(v.string()),
    paymentStatus: v.optional(v.union(v.literal("pending"), v.literal("paid"), v.literal("refunded"))),
    pricePaid: v.optional(v.number()), // USD cents
  })
    .index("by_date", ["date", "status"])
    .index("by_customer", ["customerId", "createdAt"])
    .index("by_stylist", ["stylistId", "date"]),

  // ===== Audit Log =====
  auditLog: defineTable({
    entity: v.string(), // e.g. "bookings"
    entityId: v.string(), // document ID
    action: v.string(), // e.g. "status_changed"
    details: v.string(), // JSON string with before/after
    actorId: v.optional(v.string()), // Clerk user ID
    actorName: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_entity", ["entity", "entityId", "createdAt"]),

  // ===== Gallery =====
  gallery: defineTable({
    category: v.union(v.literal("hair"), v.literal("makeup")),
    titleEn: v.optional(v.string()),
    titleVi: v.optional(v.string()),
    beforeImageUrl: v.optional(v.string()),
    afterImageUrl: v.string(),
    stylistId: v.optional(v.id("team")),
    isFeatured: v.boolean(),
    createdAt: v.number(),
  }).index("by_category", ["category", "createdAt"]),

  // ===== Blog Posts =====
  blogPosts: defineTable({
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
    publishedAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_published", ["isPublished", "publishedAt"]),

  // ===== Gift Cards =====
  giftCards: defineTable({
    code: v.string(),
    amount: v.number(), // USD cents
    balance: v.number(), // USD cents
    recipientName: v.string(),
    recipientEmail: v.string(),
    senderName: v.optional(v.string()),
    message: v.optional(v.string()),
    stripePaymentId: v.optional(v.string()),
    isRedeemed: v.boolean(),
    createdAt: v.number(),
    expiresAt: v.number(),
  })
    .index("by_code", ["code"])
    .index("by_email", ["recipientEmail"]),

  // ===== Loyalty Points =====
  loyaltyPoints: defineTable({
    customerId: v.string(), // Clerk user ID
    points: v.number(),
    reason: v.string(),
    bookingId: v.optional(v.id("bookings")),
    createdAt: v.number(),
  }).index("by_customer", ["customerId", "createdAt"]),

  // ===== Reviews / Testimonials =====
  testimonials: defineTable({
    customerName: v.string(),
    rating: v.number(),
    textEn: v.string(),
    textVi: v.optional(v.string()),
    source: v.union(
      v.literal("google"),
      v.literal("manual"),
      v.literal("facebook")
    ),
    isApproved: v.boolean(),
    createdAt: v.number(),
  }).index("by_approved", ["isApproved", "createdAt"]),

  // ===== Contact Messages =====
  contactMessages: defineTable({
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    message: v.string(),
    isRead: v.boolean(),
    createdAt: v.number(),
  }).index("by_read", ["isRead", "createdAt"]),
});
