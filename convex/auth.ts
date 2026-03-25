import { QueryCtx, MutationCtx } from "./_generated/server";

function getAdminAllowlist() {
  return (process.env.ADMIN_CLERK_USER_IDS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

export function isAllowlistedAdminClerkId(clerkId: string | null | undefined) {
  return !!clerkId && getAdminAllowlist().includes(clerkId);
}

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

export async function getCurrentUserRole(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;

  if (isAllowlistedAdminClerkId(identity.subject)) {
    return "admin" as const;
  }

  const user = await getCurrentUser(ctx);
  return user?.role ?? null;
}

/**
 * Require the caller to be an admin. Throws if not.
 */
export async function requireAdmin(ctx: QueryCtx | MutationCtx) {
  const identity = await requireAuth(ctx);
  const user = await getCurrentUser(ctx);
  if (!isAllowlistedAdminClerkId(identity.subject) && (!user || user.role !== "admin")) {
    throw new Error("Unauthorized: admin access required");
  }
  return user ?? {
    clerkId: identity.subject,
    email: identity.email?.toLowerCase(),
    name: undefined,
    role: "admin" as const,
  };
}

/**
 * Require the caller to be staff or admin. Throws if not.
 */
export async function requireStaffOrAdmin(ctx: QueryCtx | MutationCtx) {
  const identity = await requireAuth(ctx);
  if (isAllowlistedAdminClerkId(identity.subject)) {
    return {
      clerkId: identity.subject,
      email: identity.email?.toLowerCase(),
      name: undefined,
      role: "admin" as const,
    };
  }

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
