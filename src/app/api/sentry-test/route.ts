import { NextRequest, NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";

export const runtime = "nodejs";

function isAuthorized(req: NextRequest): boolean {
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const allowed = [process.env.SENTRY_TEST_SECRET, process.env.CRON_SECRET].filter(
    Boolean
  ) as string[];
  return Boolean(token) && allowed.includes(token);
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const label =
    typeof body?.label === "string" && body.label.trim()
      ? body.label.trim()
      : "manual-sentry-test";

  const err = new Error(`[SENTRY_TEST] ${label}`);
  const eventId = Sentry.captureException(err, {
    level: "error",
    tags: {
      source: "api/sentry-test",
      env: process.env.NODE_ENV ?? "unknown",
    },
    extra: {
      timestamp: new Date().toISOString(),
    },
  });

  await Sentry.flush(2000);

  return NextResponse.json({ ok: true, eventId, label });
}
