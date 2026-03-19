import { NextRequest, NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
import {
  sendSms,
  bookingConfirmationSms,
  bookingReminderSms,
} from "@/lib/twilio";

type SmsType = "booking-confirmation" | "booking-reminder";

export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Restrict to staff/admin only — prevent any signed-in user from sending SMS
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const role = (user.publicMetadata as { role?: string })?.role;
  if (role !== "admin" && role !== "staff") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { type, phoneNumber, data } = body as {
    type?: SmsType;
    phoneNumber?: string;
    data?: Record<string, string>;
  };

  if (!type || !phoneNumber || !data) {
    return NextResponse.json(
      { error: "Missing type, phoneNumber, or data" },
      { status: 400 }
    );
  }

  // Basic E.164 validation
  if (!/^\+[1-9]\d{6,14}$/.test(phoneNumber)) {
    return NextResponse.json(
      { error: "Phone number must be in E.164 format (e.g. +16125551234)" },
      { status: 400 }
    );
  }

  const lang = (data.lang as "en" | "vi") ?? "en";
  const msgData = {
    customerName: data.customerName ?? "",
    serviceName: data.serviceName ?? "",
    date: data.date ?? "",
    time: data.time ?? "",
    lang,
  };

  let message: string;

  switch (type) {
    case "booking-confirmation":
      message = bookingConfirmationSms(msgData);
      break;
    case "booking-reminder":
      message = bookingReminderSms(msgData);
      break;
    default:
      return NextResponse.json({ error: "Unknown SMS type" }, { status: 400 });
  }

  await sendSms({ phoneNumber, message });

  return NextResponse.json({ success: true });
}
