# SENTRY_RUNBOOK.md — Xinh & Shine Triage Guide

> Stack-specific runbook. Read this alongside AGENTS.md Phase 1-7.
> Updated: 2026-03-22

---

## Retrieval Checklist (BEFORE reasoning)

When investigating any Sentry issue, collect ALL of these before proposing any fix:

```bash
# 1. Full Sentry issue
/home/tung/.openclaw/workspace/scripts/sentry-fetch-issue.sh <issue-id>

# 2. Recent commits touching implicated file
cd /home/tung/.openclaw/workspace/projects/business-ops/marketing/xinh-and-shine/landing/app
git log --oneline -10 -- <file-path>

# 3. Check KNOWN_ISSUES.md for pattern match
grep -i "<error-keyword>" ops/KNOWN_ISSUES.md

# 4. Find error signature in codebase
grep -rn "<error-string>" src/ convex/ --include="*.ts" --include="*.tsx"

# 5. Check if env var is missing (for runtime errors)
grep "process.env.<VAR>" src/ convex/ -rn --include="*.ts"
```

Only after collecting evidence: propose fix.

---

## Error Pattern → Root Cause Map

### Auth Errors

| Sentry pattern | Likely cause | Check |
|---------------|-------------|-------|
| `ClerkRuntimeError` | Missing/expired Clerk session | `CLERK_SECRET_KEY` in Vercel env |
| `auth() returned null` | Middleware not running | `src/proxy.ts` exports correct matcher |
| `JWT verification failed` | Clock skew or wrong issuer | Domain is hardcoded in `convex/auth.config.ts` as `clerk.xinhandshine.com` |
| `requireStaffOrAdmin: not authorized` | User role not set in Convex | Check `convex/users` for user's role field |

### Convex Errors

| Sentry pattern | Likely cause | Check |
|---------------|-------------|-------|
| `ConvexError: ...` | Mutation validation failed | Check `v.id("...")` args match actual table |
| `TypeError: Cannot read properties of null` in Convex query | Missing document, null ref | Check index, add null guard |
| `ConvexHttpClient` 401 | Wrong `CRON_SECRET` or missing | Check Vercel env has `CRON_SECRET` |
| `Failed to fetch convex` | Convex deployment mismatch | Verify `NEXT_PUBLIC_CONVEX_URL` points to prod deployment |

### Stripe Errors

| Sentry pattern | Likely cause | Check |
|---------------|-------------|-------|
| `No signatures found matching` | Webhook secret wrong | Verify `STRIPE_WEBHOOK_SECRET` in Vercel matches Stripe dashboard |
| `stripe.checkout.sessions.retrieve` 404 | Session expired (>24h) | Expected — Stripe sessions expire |
| `Cannot read properties of undefined (reading 'metadata')` | Stripe event has no metadata | Check `checkout.session.completed` payload has `bookingId` |
| `INTERNAL_WEBHOOK_TOKEN` mismatch | Token rotated but Convex not updated | Check both Vercel env and Convex dashboard env |

### Email / SMS Errors

| Sentry pattern | Likely cause | Check |
|---------------|-------------|-------|
| `MessageRejected` (SES) | SES still in sandbox OR recipient not verified | Check SES production access status |
| `Email address not verified` (SES) | Sending to unverified address in sandbox | SES sandbox only permits verified addresses |
| `21608` or `21211` (Twilio) | Invalid phone number format | Should be E.164 — check input validation |
| `AuthenticationError` (Twilio) | Wrong `TWILIO_AUTH_TOKEN` | Regenerate + update Vercel env |
| `ECONNREFUSED` to SES | AWS credentials wrong/expired | Check `AWS_ACCESS_KEY_ID` + `AWS_SECRET_ACCESS_KEY` |

### Cron / Digest Errors

| Sentry pattern | Likely cause | Check |
|---------------|-------------|-------|
| `Unauthorized` on `/api/cron/daily-digest` | `CRON_SECRET` not in Vercel env | Add to Vercel Environment Variables |
| `markReminderSent` fails | Booking `_id` type mismatch | Confirm bookmark ID is `Id<"bookings">` |
| Cron not firing | Vercel cron schedule wrong | Check `vercel.json` cron definition |

### Upload / S3 Errors

| Sentry pattern | Likely cause | Check |
|---------------|-------------|-------|
| `AccessDenied` (S3) | IAM policy too restrictive | Check IAM user has `s3:PutObject` on the bucket |
| `NoSuchBucket` | `AWS_S3_BUCKET` wrong | Check env var |
| CORS error on upload | CloudFront / S3 CORS config | Check S3 bucket CORS policy allows `www.xinhandshine.com` |

---

## Severity → Response Time

| Severity | Define | Target |
|----------|--------|--------|
| **P0** | Payment flow broken, site down, data loss | Fix within 1 hour. Consider rollback first. |
| **P1** | Booking broken, admin down, auth failing | Fix within 4 hours |
| **P2** | Feature degraded, emails not sending, reminder failing | Fix within 24 hours |
| **P3** | Cosmetic, low-traffic, edge case | Next sprint |

---

## P0 Response: Rollback First Protocol

If a P0 is a regression (introduced by recent commit):
```bash
# Identify bad commit
git log --oneline -5

# Revert
git revert <hash> && git push origin main
# Then investigate the root cause calmly
```

Don't try to hot-fix a P0 before understanding it. Rollback buys time.

---

## Verifying a Fix Before Proposing

Always run these locally before the fix proposal:
```bash
cd /home/tung/.openclaw/workspace/projects/business-ops/marketing/xinh-and-shine/landing/app

npm run lint          # 0 errors required
npx tsc --noEmit      # 0 errors required
npm run build         # must complete clean
```

For webhook fixes, also test:
```bash
./scripts/test-sentry-webhook.sh   # Sentry webhook smoke test
```

---

## Telegram Alert Format (what you receive)

Incoming Sentry alerts via `/api/sentry-webhook` forward to Telegram. The message contains:
- Level emoji (🚨 error/fatal, ⚠️ warning, ℹ️ info) + header "Sentry Alert — xinhandshine.com"
- Error title
- Error level (uppercase)
- Location (file:line from top stack frame, if available)
- Direct link to Sentry issue
- Reply prompt with issue ID for engineering agent investigation

Note: project and environment are NOT included — the header is hardcoded to "xinhandshine.com".

Always run `sentry-fetch-issue.sh` with the issue ID — the Telegram preview is trimmed.
