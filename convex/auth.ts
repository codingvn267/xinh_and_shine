import { QueryCtx, MutationCtx } from "./_generated/server";

/**
 * Get the current authenticated user from the users table.
 * Returns null if not authenticated or user not found.
 */
export async function getCurrentUser(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;
  const user = await ctx.db
    .query("users")
    .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
    .first();
  return user;
}

/**
 * Require the caller to be an admin. Throws if not.
 */
export async function requireAdmin(ctx: QueryCtx | MutationCtx) {
  const user = await getCurrentUser(ctx);
  if (!user || user.role !== "admin") {
    throw new Error("Unauthorized: admin access required");
  }
  return user;
}

/**
 * Require the caller to be staff or admin. Throws if not.
 */
export async function requireStaffOrAdmin(ctx: QueryCtx | MutationCtx) {
  const user = await getCurrentUser(ctx);
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    throw new Error("Unauthorized: staff or admin access required");
  }
  return user;
}

/**
 * Require the caller to be authenticated. Throws if not.
 */
export async function requireAuth(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Unauthorized: authentication required");
  }
  return identity;
}
