#!/usr/bin/env bash
# Test the Sentry → Telegram webhook pipeline
# Usage:
#   ./scripts/test-sentry-webhook.sh                        # test production
#   ./scripts/test-sentry-webhook.sh http://localhost:3000  # test local dev
#
# Set SENTRY_INCOMING_WEBHOOK_SECRET env var if your webhook requires signature validation:
#   SENTRY_INCOMING_WEBHOOK_SECRET=<secret> ./scripts/test-sentry-webhook.sh

set -euo pipefail

BASE_URL="${1:-https://xinhandshine.com}"
ENDPOINT="$BASE_URL/api/sentry-webhook"

PAYLOAD='{
  "action": "triggered",
  "data": {
    "issue": {
      "id": "TEST-001",
      "short_id": "TEST-001",
      "title": "Test error: Sentry → Telegram pipeline verification",
      "level": "error",
      "web_url": "https://sentry.io/organizations/xinhshine/issues/TEST-001/"
    }
  }
}'

echo "Testing webhook at: $ENDPOINT"
echo ""

# Build headers array
HEADERS=(-H "Content-Type: application/json" -H "sentry-hook-resource: issue_alert")

# Add HMAC signature if secret is provided
if [[ -n "${SENTRY_INCOMING_WEBHOOK_SECRET:-}" ]]; then
  SIG="sha256=$(echo -n "$PAYLOAD" | openssl dgst -sha256 -hmac "$SENTRY_INCOMING_WEBHOOK_SECRET" | awk '{print $2}')"
  HEADERS+=(-H "sentry-hook-signature: $SIG")
  echo "Signing request with SENTRY_INCOMING_WEBHOOK_SECRET"
else
  echo "No SENTRY_INCOMING_WEBHOOK_SECRET set — sending without signature (OK if not configured in Vercel yet)"
fi

echo ""

HTTP_STATUS=$(curl -s -L -o /tmp/webhook-response.json -w "%{http_code}" \
  -X POST "$ENDPOINT" \
  "${HEADERS[@]}" \
  -d "$PAYLOAD")

BODY=$(cat /tmp/webhook-response.json)

echo "HTTP Status: $HTTP_STATUS"
echo "Response:    $BODY"
echo ""

if [[ "$HTTP_STATUS" == "200" ]]; then
  if echo "$BODY" | grep -q '"ok":true'; then
    echo "✅ SUCCESS — check your Telegram for the test message!"
  elif echo "$BODY" | grep -q 'missing_telegram_env'; then
    echo "⚠️  Webhook reached but Telegram env vars are missing."
    echo "   Set SENTRY_TELEGRAM_BOT_TOKEN and SENTRY_TELEGRAM_CHAT_ID in Vercel, then redeploy."
  else
    echo "⚠️  Unexpected response — check the body above."
  fi
elif [[ "$HTTP_STATUS" == "401" ]]; then
  echo "❌ Signature mismatch — set SENTRY_INCOMING_WEBHOOK_SECRET correctly."
else
  echo "❌ Failed with HTTP $HTTP_STATUS"
fi
