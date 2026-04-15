import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/../convex/_generated/api";
import { sendEmail } from "@/lib/aws/ses";
import { bookingConfirmationHtml, giftCardPurchaseHtml } from "@/lib/aws/email-templates";

const TELEGRAM_API = "https://api.telegram.org";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-02-25.clover",
});

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

function escapeMarkdown(text: string): string {
  return text.replace(/[_*[\]()~`>#+=|{}.!-]/g, "\\$&");
}

async function notifyBookingTelegram(meta: Record<string, string>, amount: number) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  const dollars = (amount / 100).toFixed(2);
  const lines = [
    `💇 *New Booking Confirmed*`,
    ``,
    `*Customer:* ${escapeMarkdown(meta.name || "Unknown")}`,
    `*Service:* ${escapeMarkdown(meta.service || "N/A")}`,
    meta.stylist ? `*Stylist:* ${escapeMarkdown(meta.stylist)}` : null,
    `*Date:* ${escapeMarkdown(meta.date || "N/A")} at ${escapeMarkdown(meta.time || "N/A")}`,
    `*Paid:* \\$${escapeMarkdown(dollars)}`,
    meta.phone ? `*Phone:* ${escapeMarkdown(meta.phone)}` : null,
    meta.email ? `*Email:* ${escapeMarkdown(meta.email)}` : null,
  ].filter(Boolean).join("\n");

  await fetch(`${TELEGRAM_API}/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: lines,
      parse_mode: "MarkdownV2",
    }),
  }).catch((err) => console.error("[webhook] Telegram notify failed:", err));
}

async function notifyBookingEmail(meta: Record<string, string>, amount: number) {
  const customerEmail = meta.email;
  const shopEmail = "hello@xinhandshine.com";
  const dollars = (amount / 100).toFixed(2);

  // Send confirmation to customer
  if (customerEmail) {
    const html = bookingConfirmationHtml({
      customerName: meta.name || "Valued Customer",
      serviceName: meta.service || "Hair Service",
      date: meta.date || "",
      time: meta.time || "",
      stylistName: meta.stylist,
      lang: "en",
    });
    await sendEmail({
      to: customerEmail,
      subject: "Booking Confirmed ✨ — Xinh & Shine Hair Lab",
      html,
    }).catch((err) => console.error("[webhook] Customer email failed:", err));
  }

  // Send notification to shop
  const shopHtml = `
    <h2>New Booking Received</h2>
    <p><strong>Customer:</strong> ${meta.name || "Unknown"}</p>
    <p><strong>Service:</strong> ${meta.service || "N/A"}</p>
    ${meta.stylist ? `<p><strong>Stylist:</strong> ${meta.stylist}</p>` : ""}
    <p><strong>Date:</strong> ${meta.date || "N/A"} at ${meta.time || "N/A"}</p>
    <p><strong>Amount:</strong> $${dollars}</p>
    ${meta.phone ? `<p><strong>Phone:</strong> ${meta.phone}</p>` : ""}
    ${meta.email ? `<p><strong>Email:</strong> ${meta.email}</p>` : ""}
    ${meta.notes ? `<p><strong>Notes:</strong> ${meta.notes}</p>` : ""}
  `;
  await sendEmail({
    to: shopEmail,
    subject: `New Booking: ${meta.name || "Customer"} — ${meta.service || "Service"} on ${meta.date || "TBD"}`,
    html: shopHtml,
  }).catch((err) => console.error("[webhook] Shop email failed:", err));
}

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
        const recipientEmail = session.metadata?.recipientEmail || "";
        const recipientName = session.metadata?.recipientName || "";
        const senderName = session.metadata?.senderName || undefined;
        const message = session.metadata?.message || undefined;
        const amount = Number(session.metadata?.amount || 0);

        const result = await convex.mutation(api.giftCards.createFromWebhook, {
          webhookToken: process.env.INTERNAL_WEBHOOK_TOKEN || "",
          stripePaymentId: session.id,
          amount,
          recipientName,
          recipientEmail,
          senderName,
          message,
        });

        // Only send email for newly created gift cards (idempotent)
        if (result && !result.alreadyExisted && recipientEmail) {
          const dollars = (amount / 100).toFixed(2);
          const html = giftCardPurchaseHtml({
            recipientName,
            senderName,
            amount: `$${dollars}`,
            code: result.code,
            message,
            lang: "en",
          });
          await sendEmail({
            to: recipientEmail,
            subject: "You received a Gift Card! 🎁 — Xinh & Shine Hair Lab",
            html,
          }).catch((err) => console.error("[webhook] Gift card email failed:", err));
        }
      } else {
        const result = await convex.mutation(api.bookings.confirmPayment, {
          stripeSessionId: session.id,
        });

        // Only send notifications if the booking was newly confirmed (not a replay)
        if (result) {
          const meta = (session.metadata || {}) as Record<string, string>;
          const amount = session.amount_total || 0;
          await Promise.allSettled([
            notifyBookingTelegram(meta, amount),
            notifyBookingEmail(meta, amount),
          ]);
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
