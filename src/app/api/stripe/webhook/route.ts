import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/../convex/_generated/api";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-02-25.clover",
});

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status === "paid") {
      const flow = session.metadata?.flow;
      if (flow === "gift_card") {
        await convex.mutation(api.giftCards.createFromWebhook, {
          webhookToken: process.env.INTERNAL_WEBHOOK_TOKEN || "",
          stripePaymentId: session.id,
          amount: Number(session.metadata?.amount || 0),
          recipientName: session.metadata?.recipientName || "",
          recipientEmail: session.metadata?.recipientEmail || "",
          senderName: session.metadata?.senderName || undefined,
          message: session.metadata?.message || undefined,
        });
      } else {
        await convex.mutation(api.bookings.confirmPayment, {
          stripeSessionId: session.id,
        });
      }
    }
  }

  return NextResponse.json({ received: true });
}
