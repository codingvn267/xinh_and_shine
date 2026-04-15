import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/../convex/_generated/api";
import type { Id } from "@/../convex/_generated/dataModel";
import { sendEmail } from "@/lib/aws/ses";
import { bookingReminderHtml } from "@/lib/aws/email-templates";
import { sendSms, bookingReminderSms } from "@/lib/twilio";

const TELEGRAM_API = "https://api.telegram.org";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

function escapeMarkdown(text: string): string {
  return text.replace(/[_*[\]()~`>#+=|{}.!-]/g, "\\$&");
}

function getTomorrowCT(): string {
  const now = new Date();
  // America/Chicago offset
  const ct = new Date(now.toLocaleString("en-US", { timeZone: "America/Chicago" }));
  ct.setDate(ct.getDate() + 1);
  return ct.toISOString().slice(0, 10);
}

export async function GET(request: NextRequest) {
  // Verify cron secret (Vercel sends this header for cron jobs)
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tomorrow = getTomorrowCT();
  const bookings = await convex.query(api.bookings.listByDate, { date: tomorrow });

  // Filter to only confirmed/pending bookings
  const active = bookings.filter(
    (b) => b.status === "confirmed" || b.status === "pending"
  );

  if (active.length === 0) {
    return NextResponse.json({ message: "No bookings tomorrow", date: tomorrow });
  }

  // Group by stylist
  const byStylist = new Map<string, typeof active>();
  for (const b of active) {
    const stylist = b.stylistName || "Unassigned";
    if (!byStylist.has(stylist)) byStylist.set(stylist, []);
    byStylist.get(stylist)!.push(b);
  }

  // Sort each group by time
  for (const group of byStylist.values()) {
    group.sort((a, b) => a.time.localeCompare(b.time));
  }

  // Build Telegram message
  await sendTelegramDigest(tomorrow, byStylist, active.length);

  // Build email digest to shop
  await sendEmailDigest(tomorrow, byStylist, active.length);

  // Send per-customer reminders (email + SMS)
  const reminderResults = await sendCustomerReminders(active);

  return NextResponse.json({
    message: "Digest sent",
    date: tomorrow,
    count: active.length,
    reminders: reminderResults,
  });
}

async function sendTelegramDigest(
  date: string,
  byStylist: Map<string, Array<{ customerName: string; serviceName?: string; time: string; customerPhone: string }>>,
  total: number
) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  const lines: string[] = [
    `📋 *Tomorrow's Schedule* — ${escapeMarkdown(date)}`,
    `${escapeMarkdown(String(total))} appointment${total === 1 ? "" : "s"}`,
    "",
  ];

  for (const [stylist, bookings] of byStylist) {
    lines.push(`*${escapeMarkdown(stylist)}:*`);
    for (const b of bookings) {
      const svc = b.serviceName || "Service";
      lines.push(
        `  ${escapeMarkdown(b.time)} — ${escapeMarkdown(b.customerName)} \\(${escapeMarkdown(svc)}\\)`
      );
    }
    lines.push("");
  }

  await fetch(`${TELEGRAM_API}/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: lines.join("\n"),
      parse_mode: "MarkdownV2",
    }),
  }).catch((err) => console.error("[digest] Telegram failed:", err));
}

async function sendEmailDigest(
  date: string,
  byStylist: Map<string, Array<{ customerName: string; serviceName?: string; time: string; customerPhone: string }>>,
  total: number
) {
  const stylistSections = Array.from(byStylist.entries())
    .map(([stylist, bookings]) => {
      const rows = bookings
        .map(
          (b) =>
            `<tr>
              <td style="padding:8px;border-bottom:1px solid #eee;">${b.time}</td>
              <td style="padding:8px;border-bottom:1px solid #eee;">${b.customerName}</td>
              <td style="padding:8px;border-bottom:1px solid #eee;">${b.serviceName || "—"}</td>
              <td style="padding:8px;border-bottom:1px solid #eee;">${b.customerPhone}</td>
            </tr>`
        )
        .join("");
      return `
        <h3 style="color:#e91e8c;margin:16px 0 8px;">${stylist}</h3>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <thead>
            <tr style="background:#fdf2f8;">
              <th style="padding:8px;text-align:left;">Time</th>
              <th style="padding:8px;text-align:left;">Client</th>
              <th style="padding:8px;text-align:left;">Service</th>
              <th style="padding:8px;text-align:left;">Phone</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>`;
    })
    .join("");

  const html = `
<!DOCTYPE html>
<html><head><meta charset="UTF-8"></head>
<body style="font-family:'Be Vietnam Pro',Arial,sans-serif;max-width:700px;margin:0 auto;padding:20px;color:#333;">
  <div style="text-align:center;padding:20px 0;border-bottom:2px solid #e91e8c;">
    <h1 style="color:#e91e8c;margin:0;">Xinh & Shine Hair Lab</h1>
  </div>
  <div style="padding:24px 0;">
    <h2>📋 Tomorrow's Schedule — ${date}</h2>
    <p><strong>${total}</strong> appointment${total === 1 ? "" : "s"} booked</p>
    ${stylistSections}
  </div>
  <div style="border-top:1px solid #eee;padding-top:12px;font-size:12px;color:#999;text-align:center;">
    Xinh & Shine Hair Lab · New Hope, MN
  </div>
</body></html>`.trim();

  await sendEmail({
    to: "hello@xinhandshine.com",
    subject: `📋 Tomorrow's Schedule: ${total} appointment${total === 1 ? "" : "s"} — ${date}`,
    html,
  }).catch((err) => console.error("[digest] Email failed:", err));
}

// --- Per-customer reminders ---

interface BookingRecord {
  _id: string;
  customerName: string;
  customerEmail?: string;
  customerPhone: string;
  serviceName?: string;
  stylistName?: string;
  date: string;
  time: string;
  reminderSent: boolean;
}

async function sendCustomerReminders(
  bookings: BookingRecord[]
): Promise<{ sent: number; skipped: number }> {
  const toRemind = bookings.filter((b) => !b.reminderSent);
  let sent = 0;

  for (const b of toRemind) {
    const promises: Promise<unknown>[] = [];

    // Email reminder
    if (b.customerEmail) {
      const html = bookingReminderHtml({
        customerName: b.customerName,
        serviceName: b.serviceName || "Hair Service",
        date: b.date,
        time: b.time,
        stylistName: b.stylistName,
        lang: "en",
      });
      promises.push(
        sendEmail({
          to: b.customerEmail,
          subject: "Appointment Reminder ⏰ — Xinh & Shine Hair Lab",
          html,
        })
      );
    }

    // SMS reminder (only if phone looks like E.164)
    if (b.customerPhone && /^\+[1-9]\d{6,14}$/.test(b.customerPhone)) {
      const msg = bookingReminderSms({
        customerName: b.customerName,
        serviceName: b.serviceName || "Hair Service",
        date: b.date,
        time: b.time,
        lang: "en",
      });
      promises.push(
        sendSms({ phoneNumber: b.customerPhone, message: msg })
      );
    }

    if (promises.length > 0) {
      const results = await Promise.allSettled(promises);
      // Only mark as sent if at least one delivery succeeded
      const anySucceeded = results.some(
        (r) => r.status === "fulfilled" && r.value !== undefined
      );
      if (anySucceeded) {
        await convex
          .mutation(api.bookings.markReminderSent, { id: b._id as Id<"bookings"> })
          .catch((err) => console.error(`[reminder] markReminderSent failed for ${b._id}:`, err));
        sent++;
      } else {
        console.error(`[reminder] All deliveries failed for ${b._id}, will retry next run`);
      }
    }
  }

  return { sent, skipped: bookings.length - toRemind.length };
}
