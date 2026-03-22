# KNOWN_ISSUES.md — Xinh & Shine

> Running list of confirmed bugs, root causes, and fixes.
> Every resolved incident should add or update an entry here.
> Format: newest first.

---

## Template for new entries

```
### [ERROR-FINGERPRINT] Short description
- **First seen:** YYYY-MM-DD
- **Resolved:** YYYY-MM-DD (commit: `<hash>`)
- **Sentry ID(s):** XINHSHINE-XXX
- **Root cause:** [What actually failed and why]
- **Fix:** [What was changed]
- **Verify:** [Command or check to confirm it's fixed]
- **Notes:** [Edge cases, why previous assumption was wrong if applicable]
```

---

## Active Known Issues

*(none documented yet — first incidents will be added here)*

---

## Resolved Issues

### [MIDDLEWARE-CONFLICT] Both middleware.ts and proxy.ts detected
- **First seen:** 2026-03-22
- **Resolved:** 2026-03-22 (commit: `ed729ca`)
- **Root cause:** Added `src/middleware.ts` as part of security hardening, but `src/proxy.ts` already existed as the Clerk middleware. Next.js cannot have both.
- **Fix:** Deleted `src/middleware.ts`. `src/proxy.ts` handles `/admin` + `/account` protection via `auth.protect()`.
- **Verify:** `npm run build` — should show `ƒ Proxy (Middleware)` once, not error.
- **Notes:** Next.js uses `middleware.ts` or `proxy.ts` — only one can exist. Clerk's convention in this project is `proxy.ts`.

### [TYPECHECK-LOGAUDIT] ctx.db.insert type mismatch in logAudit helper
- **First seen:** 2026-03-22
- **Resolved:** 2026-03-22 (commit: `ed729ca`)
- **Root cause:** `logAudit` in `convex/bookings.ts` typed `ctx` as `{ db: { insert: (...args: unknown[]) => Promise<unknown> } }`. This is incompatible with Convex's actual `GenericMutationCtx` which has typed `insert<TableName>`.
- **Fix:** Imported `MutationCtx` from `convex/_generated/server` and used it as the type for `ctx`.
- **Verify:** `npx tsc --noEmit` — 0 errors.
- **Notes:** Always use generated Convex types (`MutationCtx`, `QueryCtx`) for helper functions instead of manually typing db methods.

### [LINT-UNSAFE-FUNCTION-TYPE] `Function` type in logAudit
- **First seen:** 2026-03-20
- **Resolved:** 2026-03-20 (commit: `298b62f`)
- **Root cause:** `ctx.db.insert` typed as `Function` — caught by `@typescript-eslint/no-unsafe-function-type`.
- **Fix:** Changed to explicit signature `(...args: unknown[]) => Promise<unknown>` (temporarily), then properly fixed with `MutationCtx`.

### [LINT-EXPLICIT-ANY] `as any` cast in daily-digest cron
- **First seen:** 2026-03-20
- **Resolved:** 2026-03-20 (commit: `298b62f`)
- **Root cause:** `b._id as any` passed to `markReminderSent` mutation.
- **Fix:** Imported `Id` type from `convex/_generated/dataModel`, cast as `Id<"bookings">`.
- **Verify:** `npm run lint` — 0 errors.

### [LINT-UNESCAPED-ENTITY] Apostrophe in JSX
- **First seen:** 2026-03-20
- **Resolved:** 2026-03-20 (commit: `298b62f`)
- **Root cause:** `{cancelTarget.name}'s booking` — raw apostrophe in JSX string.
- **Fix:** Changed to `{cancelTarget.name}&apos;s booking`.
- **Verify:** `npm run lint` — 0 errors.
