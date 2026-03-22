# Xinh & Shine — Strict Release Gate

No production deploy unless all checks below pass.

## 0) Branching / Change Control
- Work only in dev branch / feature branch.
- Keep production branch protected.
- No direct hotfix in production unless outage (P0/P1) and explicit approval.

## 1) Required Quality Gates (must pass)
Run from app root:

```bash
npm run lint
npm run typecheck
npm run build
npm run verify:content
npm audit --audit-level=high --omit=dev
```

## 2) Security/Config Gate
- Clerk prod auth configured (`CLERK_JWT_ISSUER_DOMAIN`, prod keys)
- Admin allowlist configured (`ADMIN_CLERK_USER_IDS`)
- Webhook secret parity confirmed (`INTERNAL_WEBHOOK_TOKEN` app + Convex)
- Sentry webhook secret set and test notification successful

## 3) Functional Smoke Gate
- Public booking flow works end-to-end
- Stripe checkout + webhook confirmation works
- Admin `/admin` + `/admin/bookings` works
- Daily digest endpoint auth + run tested (`/api/cron/daily-digest`)
- Reminder automation path tested (if enabled)

## 4) Deploy Decision
Deploy only when:
- All gates green
- Rollback path identified (previous commit/tag)
- Explicit human approval recorded

## 5) Post-Deploy Verification
- Re-run smoke checks on production URL
- Verify Sentry receives real errors and Telegram alert forwarding
- Monitor 24h for auth, booking, webhook, and notification errors
