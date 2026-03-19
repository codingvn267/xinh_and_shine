import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createRateLimiter } from "@/lib/rate-limit";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-02-25.clover",
});

// 30 lookups per IP per 15 min (success page refreshes)
const limiter = createRateLimiter({ limit: 30, windowMs: 15 * 60 * 1000 });

export async function GET(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!limiter.check(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }
  const sessionId = request.nextUrl.searchParams.get("session_id");
  if (!sessionId) {
    return NextResponse.json({ error: "Missing session_id" }, { status: 400 });
  }

  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (session.payment_status !== "paid") {
    return NextResponse.json({ error: "Payment not completed" }, { status: 402 });
  }

  // Return only non-sensitive booking details needed by the success page.
  // PII (phone, email) is intentionally excluded — it lives in Stripe/Convex only.
  const m = session.metadata ?? {};
  return NextResponse.json({
    service: m.service,
    stylist: m.stylist,
    date: m.date,
    time: m.time,
    name: m.name,
  });
}
