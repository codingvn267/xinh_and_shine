# PROJECT_MAP.md — Xinh & Shine Hair Lab

> **KEEP THIS CURRENT.** Any deploy that changes architecture, env vars, or external services must update this file in the same commit.

Last reviewed: 2026-03-22 | After: `28242e4` (security: require SENTRY_INCOMING_WEBHOOK_SECRET)

---

## Identity

| Field | Value |
|-------|-------|
| App name | Xinh & Shine Hair Lab |
| Production URL | https://www.xinhandshine.com |
| GitHub | https://github.com/tbot6677028-beep/xinh-and-shine |
| Deploy platform | Vercel (auto-deploy on push to `main`) |
| App root | `/home/tung/.openclaw/workspace/projects/business-ops/marketing/xinh-and-shine/landing/app` |

---

## Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js (App Router) | 16.2.0 |
| Database / backend | Convex | ^1.33.0 |
| Auth | Clerk | ^7.0.4 |
| Payments | Stripe | ^20.4.1 |
| Email | AWS SES (us-east-1) | @aws-sdk/client-ses ^3 |
| SMS | Twilio | ^5.x |
| File storage | AWS S3 + CloudFront | @aws-sdk/client-s3 ^3 |
| Error tracking | Sentry | @sentry/nextjs ^10.43.0 |
| Language | TypeScript | strict mode |

---

## External Services

| Service | Purpose | Config location |
|---------|---------|-----------------|
| Convex prod | Database + mutations | `NEXT_PUBLIC_CONVEX_URL`, prod deployment: `grandiose-falcon-968` |
| Convex dev | Local dev | `sensible-mink-980` |
| Clerk | Auth / user management | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, JWT domain: `clerk.xinhandshine.com` |
| Stripe | Booking deposits, gift cards | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, webhook at `/api/stripe/webhook` |
| AWS SES | Transactional emails | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, from: `hello@xinhandshine.com`, region: `us-east-1`. Domain verified ✅ |
| Twilio | SMS reminders / confirmations | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, from: `+18773319946` |
| AWS S3 | Media uploads | `AWS_S3_BUCKET`, `AWS_CLOUDFRONT_DOMAIN` |
| Sentry | Error tracking + alerts | `NEXT_PUBLIC_SENTRY_DSN`, org: `xinhshine`, project: `javascript-nextjs` |
| Telegram | Shop owner alerts | `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` |

---

## Key Flows

### Booking Flow
```
User → /booking → Stripe checkout (/api/stripe/checkout)
     → Convex: bookings.createFromCheckout (pending booking)
     → Stripe payment → webhook (/api/stripe/webhook)
     → Convex: bookings.confirmPayment
     → Telegram alert + SES email to shop
     → SES confirmation email to customer
```

### Gift Card Flow
```
User → /gift-cards → Stripe checkout (/api/stripe/gift-card-checkout)
     → Stripe webhook → Convex: giftCards.createFromWebhook
     → INTERNAL_WEBHOOK_TOKEN used for Convex mutation auth
```

### Daily Reminder Cron
```
Vercel cron (1AM UTC = 7PM CST / 8PM CDT daily) → GET /api/cron/daily-digest
     → Auth: Bearer CRON_SECRET header
     → Convex: bookings.listByDate (tomorrow's bookings)
     → Telegram digest to shop
     → SES digest email to shop
     → Per-customer: SES reminder + Twilio SMS (if !reminderSent)
     → Convex: bookings.markReminderSent
```

### Admin Flow
```
/admin/* → Clerk auth (proxy.ts middleware, also checks ADMIN_CLERK_USER_IDS)
         → Convex queries/mutations with requireStaffOrAdmin()
```

### Sentry Alert Flow
```
Sentry → POST /api/sentry-webhook
       → HMAC-SHA256 signature required (SENTRY_INCOMING_WEBHOOK_SECRET must be set)
       → Forwards alert to SENTRY_TELEGRAM_CHAT_ID via SENTRY_TELEGRAM_BOT_TOKEN
       → Message includes: level emoji, title, file:line from stack trace, Sentry link
```

---

## Critical Environment Variables

| Variable | Used by | Consequence if missing |
|----------|---------|----------------------|
| `CLERK_SECRET_KEY` | All auth-gated routes | Auth fails everywhere |
| `NEXT_PUBLIC_CONVEX_URL` | All data operations | Blank pages / no data |
| `STRIPE_SECRET_KEY` | Checkout, webhook | Payments broken |
| `STRIPE_WEBHOOK_SECRET` | `/api/stripe/webhook` | Payment events silently dropped |
| `INTERNAL_WEBHOOK_TOKEN` | Gift card webhook → Convex | Gift card creation fails |
| `CRON_SECRET` | `/api/cron/daily-digest` | Cron returns 401, no reminders sent |
| `TWILIO_AUTH_TOKEN` | SMS sending | SMS reminders fail silently |
| `AWS_SECRET_ACCESS_KEY` | SES email, S3 upload | Emails + uploads fail |
| `SENTRY_INCOMING_WEBHOOK_SECRET` | Sentry alert webhook | Webhook returns 500 — all alerts rejected |

---

## File Structure (key files)

```
convex/
  schema.ts          — DB schema (bookings, users, giftCards, auditLog, ...)
  bookings.ts        — All booking mutations/queries
  auth.ts            — requireAuth, requireStaffOrAdmin, requireAdmin helpers
  auth.config.ts     — Clerk JWT config for Convex
  giftCards.ts       — Gift card mutations
src/
  app/
    page.tsx                      — Homepage
    booking/page.tsx              — Booking page (Stripe checkout)
    admin/
      layout.tsx                  — Admin auth guard (ADMIN_CLERK_USER_IDS)
      bookings/page.tsx           — Admin bookings dashboard
    api/
      stripe/webhook/route.ts     — Stripe webhook handler
      stripe/checkout/route.ts    — Create Stripe session
      cron/daily-digest/route.ts  — Daily cron (requires CRON_SECRET)
      sentry-webhook/route.ts     — Sentry alert → Telegram
      health/content/route.ts     — Content health check (requires CRON_SECRET)
      sms/route.ts                — Direct SMS send
      email/route.ts              — Direct email send
      upload/route.ts             — S3 presigned upload
  proxy.ts                        — Clerk middleware (protects /admin, /account)
  lib/
    aws/ses.ts                    — SES send helper
    aws/email-templates.ts        — HTML email templates
    twilio.ts                     — SMS send helper
    rate-limit.ts                 — In-memory rate limiter (per-instance)
next.config.ts                    — Security headers including CSP + HSTS
```

---

## Security Headers (as of e69281c)

- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`
- `Content-Security-Policy` — covers script-src, style-src, img-src, connect-src, frame-src

---

## Known Limitations

- Rate limiting is **in-memory per Vercel instance** — not distributed. Stripe backend provides secondary protection.
- `INTERNAL_WEBHOOK_TOKEN` is passed in mutation args (Convex HTTPS, but architecturally impure).
- Gallery content is sparse (1 item) — verify:content passes but production gallery may look thin.
