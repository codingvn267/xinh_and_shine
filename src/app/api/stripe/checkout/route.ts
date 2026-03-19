import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/../convex/_generated/api";
import { createRateLimiter } from "@/lib/rate-limit";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-02-25.clover",
});

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

// 10 checkout initiations per IP per 15 min
const limiter = createRateLimiter({ limit: 10, windowMs: 15 * 60 * 1000 });

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!limiter.check(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }
  const body = await request.json();
  const { service, stylist, date, time, name, phone, email, notes } = body as {
    service: string;
    stylist: string;
    date: string;
    time: string;
    name: string;
    phone: string;
    email?: string;
    notes?: string;
  };

  if (!service || !date || !time || !name || !phone) {
    return NextResponse.json({ error: "Missing required booking fields" }, { status: 400 });
  }

  // Look up price from Convex services table by name
  const allServices = await convex.query(api.services.list, { activeOnly: true });
  const matched = allServices.find((s: { nameEn: string }) => s.nameEn === service);
  if (!matched) {
    return NextResponse.json({ error: "Unknown service" }, { status: 400 });
  }
  const price = matched.price;

  const origin = request.headers.get("origin") ?? process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: `${service} - Xinh & Shine Hair Lab`,
            description: `${date} at ${time} with ${stylist}`,
          },
          unit_amount: price,
        },
        quantity: 1,
      },
    ],
    customer_email: email || undefined,
    metadata: {
      service,
      stylist,
      date,
      time,
      name,
      phone,
      email: email ?? "",
      notes: notes ?? "",
      pricePaid: price.toString(),
    },
    success_url: `${origin}/booking/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/booking`,
  });

  // Pre-create the booking in Convex in pending_payment status
  await convex.mutation(api.bookings.createFromCheckout, {
    stripeSessionId: session.id,
    customerName: name,
    customerPhone: phone,
    customerEmail: email,
    serviceName: service,
    stylistName: stylist !== "Any available" ? stylist : undefined,
    date,
    time,
    notes: notes || undefined,
    pricePaid: price,
  });

  return NextResponse.json({ url: session.url });
}
