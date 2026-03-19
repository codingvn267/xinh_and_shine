import { NextRequest, NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { sendEmail } from "@/lib/aws/ses";
import {
  bookingConfirmationHtml,
  bookingReminderHtml,
  giftCardPurchaseHtml,
} from "@/lib/aws/email-templates";

type EmailType = "booking-confirmation" | "booking-reminder" | "gift-card";

export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Restrict to staff/admin only — prevent any signed-in user from sending emails
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const role = (user.publicMetadata as { role?: string })?.role;
  if (role !== "admin" && role !== "staff") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { type, to, data } = body as {
    type?: EmailType;
    to?: string;
    data?: Record<string, string>;
  };

  if (!type || !to || !data) {
    return NextResponse.json(
      { error: "Missing type, to, or data" },
      { status: 400 }
    );
  }

  const lang = (data.lang as "en" | "vi") ?? "en";

  let subject: string;
  let html: string;

  switch (type) {
    case "booking-confirmation":
      subject =
        lang === "vi"
          ? "Xác nhận đặt lịch - Xinh & Shine Hair Lab"
          : "Booking Confirmed - Xinh & Shine Hair Lab";
      html = bookingConfirmationHtml({
        customerName: data.customerName ?? "",
        serviceName: data.serviceName ?? "",
        date: data.date ?? "",
        time: data.time ?? "",
        stylistName: data.stylistName,
        lang,
      });
      break;

    case "booking-reminder":
      subject =
        lang === "vi"
          ? "Nhắc nhở lịch hẹn - Xinh & Shine Hair Lab"
          : "Appointment Reminder - Xinh & Shine Hair Lab";
      html = bookingReminderHtml({
        customerName: data.customerName ?? "",
        serviceName: data.serviceName ?? "",
        date: data.date ?? "",
        time: data.time ?? "",
        lang,
      });
      break;

    case "gift-card":
      subject =
        lang === "vi"
          ? "Bạn nhận được Gift Card! - Xinh & Shine Hair Lab"
          : "You received a Gift Card! - Xinh & Shine Hair Lab";
      html = giftCardPurchaseHtml({
        recipientName: data.recipientName ?? "",
        senderName: data.senderName,
        amount: data.amount ?? "",
        code: data.code ?? "",
        message: data.message,
        lang,
      });
      break;

    default:
      return NextResponse.json({ error: "Unknown email type" }, { status: 400 });
  }

  await sendEmail({ to, subject, html });

  return NextResponse.json({ success: true });
}
