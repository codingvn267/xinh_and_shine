import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-02-25.clover",
});

const ALLOWED_AMOUNTS = new Set([2500, 5000, 10000, 20000]);

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { amount, recipientName, recipientEmail, senderName, message } = body as {
    amount: number;
    recipientName: string;
    recipientEmail: string;
    senderName?: string;
    message?: string;
  };

  if (!ALLOWED_AMOUNTS.has(amount)) {
    return NextResponse.json({ error: "Invalid gift card amount" }, { status: 400 });
  }
  if (!recipientName || !recipientEmail) {
    return NextResponse.json({ error: "Missing recipient info" }, { status: 400 });
  }

  const origin = request.headers.get("origin") ?? process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: `Gift Card - Xinh & Shine Hair Lab`,
            description: `Gift card for ${recipientName}`,
          },
          unit_amount: amount,
        },
        quantity: 1,
      },
    ],
    customer_email: recipientEmail,
    metadata: {
      flow: "gift_card",
      amount: String(amount),
      recipientName,
      recipientEmail,
      senderName: senderName ?? "",
      message: message ?? "",
    },
    success_url: `${origin}/gift-cards?success=1`,
    cancel_url: `${origin}/gift-cards`,
  });

  return NextResponse.json({ url: session.url });
}
