import { QueryCtx, MutationCtx } from "./_generated/server";

/**
 * Get the current authenticated user from the users table.
 * Returns null if not authenticated or user not found.
 *
 * Resilience: if clerkId changed (e.g. Clerk instance migration) we fallback to
 * matching by email and auto-heal clerkId.
 */
export async function getCurrentUser(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;

  const byClerkId = await ctx.db
    .query("users")
    .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
    .first();
  if (byClerkId) return byClerkId;

  const email = identity.email?.toLowerCase();
  if (!email) return null;

  const byEmail = await ctx.db
    .query("users")
    .withIndex("by_email", (q) => q.eq("email", email))
    .first();

  // Return user found by email (read-only).
  // The upsert mutation handles clerkId re-linking on next sign-in.
  return byEmail ?? null;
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
