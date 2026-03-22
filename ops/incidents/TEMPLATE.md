# INCIDENT TEMPLATE — Xinh & Shine

Copy this file to `ops/incidents/YYYY-MM/XINHSHINE-XXX.md` when opening a new incident.

---

## [XINHSHINE-XXX] — Short title

| Field | Value |
|-------|-------|
| Date opened | YYYY-MM-DD |
| Date resolved | YYYY-MM-DD |
| Sentry issue | `XINHSHINE-XXX` |
| Severity | P0 / P1 / P2 / P3 |
| Environment | production / preview |
| Commit that introduced | `<hash>` (if regression) |
| Fix commit | `<hash>` |

---

## 1. Impact

[Who is affected, what is broken, estimated scope]

---

## 2. Likely Root Cause

[Before investigation — hypothesis]

---

## 3. Evidence

**Stack trace:**
```
<paste top 5 frames>
```

**Breadcrumbs (last 5 actions before error):**
```
<paste>
```

**Implicated file(s):**
- `src/...` line X

**Recent commits touching this file:**
```
<git log output>
```

**Similar in KNOWN_ISSUES.md:**
- [ ] Checked — [match found / no match]

---

## 4. Reproduction Steps

1. ...
2. ...

Reproducibility: `confirmed` / `intermittent` / `data-dependent`

---

## 5. Fix Patch

```diff
--- a/src/...
+++ b/src/...
@@ ... @@
- old code
+ new code
```

---

## 6. Risk + Rollback

**Risk level:** Low / Medium / High

**Other code paths affected:**
- ...

**Rollback command:**
```bash
git revert <fix-commit-hash> && git push origin main
```

---

## 7. Verification Checklist

- [ ] `npm run lint` — 0 errors
- [ ] `npx tsc --noEmit` — 0 errors
- [ ] `npm run build` — clean
- [ ] [Specific user path tested]
- [ ] Error no longer appears in Sentry (check 24h after deploy)

---

## 8. Confidence Score

**Score:** XX/100

**Reasoning:** [Why this score — what is uncertain if < 80%]

**Escalate to human if:** [Conditions that would require human review]

---

## 9. Lessons Learned

[What this incident revealed — update KNOWN_ISSUES.md with this pattern]

**Added to KNOWN_ISSUES.md:** [ ] Yes / [ ] No (explain)
