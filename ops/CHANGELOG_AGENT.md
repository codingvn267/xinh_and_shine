# CHANGELOG_AGENT.md — Infrastructure Changes Affecting Incidents

> Only infra/code changes that affect how to debug or triage incidents.
> Not a full git log — only what an on-call agent needs to know.
> Newest first.

---

## 2026-03-22 — `28242e4`

**Sentry webhook now hard-requires `SENTRY_INCOMING_WEBHOOK_SECRET`**
- Previously: if the secret was missing, unsigned webhooks were silently accepted.
- Now: missing secret → 500; invalid signature → 401. No unsigned path exists.
- If Sentry alerts stop arriving in Telegram, verify `SENTRY_INCOMING_WEBHOOK_SECRET` is set in Vercel AND matches Sentry's webhook config.

**ops/ knowledge pack tracked in git**
- PROJECT_MAP.md, SENTRY_RUNBOOK.md, KNOWN_ISSUES.md, CHANGELOG_AGENT.md, RELEASE_GATE.md, incidents/TEMPLATE.md now version-controlled.

---

## 2026-03-22 — `e69281c`

**Content-Security-Policy header added**
- All responses now include strict CSP (script-src, style-src, img-src, connect-src, frame-src, worker-src).
- If new external services are added (e.g., new CDN, third-party scripts), CSP in `next.config.ts` must be updated.
- Debug: CSP violations appear in browser console as `Refused to load` errors. They don't appear in Sentry by default.

**`convex/auth.config.ts` — named export (no behavior change)**
- Cosmetic fix for lint warning. No auth behavior changed.

---

## 2026-03-22 — `ed729ca`

**Removed `src/middleware.ts` — `src/proxy.ts` is canonical Clerk middleware**
- If `/admin` or `/account` routes suddenly allow unauthenticated access, verify `src/proxy.ts` has the correct matcher and `createRouteMatcher` paths.
- `src/middleware.ts` must NOT exist — presence of both breaks Next.js build.

**`convex/bookings.ts` — `logAudit` now uses `MutationCtx` type**
- Behavior unchanged. This was a TypeScript-only fix.

---

## 2026-03-20 — `eaa2d2d`

**`src/middleware.ts` added** *(later removed in `ed729ca` — do not re-add)*

**`Strict-Transport-Security` header added** (`next.config.ts`)
- HTTPS enforced for 1 year including subdomains.

**`/api/health/content` now requires auth**
- Endpoint: `GET /api/health/content`
- Auth: `Authorization: Bearer <CRON_SECRET>`
- Previously unauthenticated. Now returns 401 if called without the token.

---

## 2026-03-18 — `0d92e25`

**`/privacy` and `/terms` pages added**
- Static pages. No backend dependency.
- Required for Twilio toll-free number registration.

---

## 2026-03-17 — `3683764`

**Per-customer reminder SMS + email added to daily digest cron**
- Cron now sends `bookingReminderHtml` email via SES + SMS via Twilio for each booking where `!reminderSent`.
- Sets `reminderSent = true` via `bookings.markReminderSent` mutation after sending.
- Bugs here: check `TWILIO_AUTH_TOKEN`, `AWS_SECRET_ACCESS_KEY`, and Convex prod `markReminderSent` mutation.

---

## 2026-03-15 — `3276255`

**Daily digest cron added**
- Endpoint: `GET /api/cron/daily-digest`
- Schedule: `0 1 * * *` UTC (7 PM CST / 8 PM CDT)
- Auth: `Authorization: Bearer <CRON_SECRET>` — must be set in Vercel env vars.
- Convex query used: `bookings.listByDate` (no auth required — protected at API level).
- If cron fires but nothing happens: check `CRON_SECRET` in Vercel matches `.env.local`.

**Admin booking page upgraded**
- Date range filter, stylist filter, status tabs, quick action buttons, CSV export.
- Mutations used: `bookings.updateStatus`, `bookings.listByDateRange`.

**`auditLog` table added to Convex schema**
- Logs all booking status changes (who changed what, when, why).

---

## 2026-03-14 — `e66fd7c`

**Booking confirmation Telegram + email notification**
- Fires on `checkout.session.completed` Stripe webhook event.
- Sends shop Telegram alert + SES email to `hello@xinhandshine.com`.
- Both `notifyBookingTelegram()` and `notifyBookingEmail()` are fire-and-forget (errors logged but don't block response).

---

## 2026-03-10 — `566ecf7`

**Sentry webhook added**
- Endpoint: `POST /api/sentry-webhook`
- Auth: HMAC-SHA256, secret = `SENTRY_INCOMING_WEBHOOK_SECRET`.
- Uses timing-safe `crypto.timingSafeEqual` — correct implementation.
- Forwards to Telegram via `SENTRY_TELEGRAM_BOT_TOKEN` + `SENTRY_TELEGRAM_CHAT_ID`.

**Rate limiting added**
- In-memory `RateLimiter` class in `src/lib/rate-limit.ts`.
- Applied to: `/api/stripe/checkout` (10/15min), `/api/stripe/gift-card-checkout` (10/15min), `/api/stripe/session` (30/15min).
- **Limitation:** Per Vercel instance only — not shared across instances.
