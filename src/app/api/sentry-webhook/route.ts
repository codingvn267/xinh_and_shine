import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { sendEmail } from "@/lib/aws/ses";

const TELEGRAM_API = "https://api.telegram.org";

function escape(text: string): string {
  return text.replace(/[_*[\]()~`>#+=|{}.!-]/g, "\\$&");
}

async function sendTelegram(message: string) {
  const token = process.env.SENTRY_TELEGRAM_BOT_TOKEN ?? process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.SENTRY_TELEGRAM_CHAT_ID ?? process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.warn("[sentry-webhook] Telegram env missing", {
      hasToken: Boolean(token),
      hasChatId: Boolean(chatId),
    });
    return { ok: false as const, reason: "missing_telegram_env" };
  }

  const resp = await fetch(`${TELEGRAM_API}/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: message,
      parse_mode: "MarkdownV2",
      disable_web_page_preview: true,
    }),
  });

  const text = await resp.text();
  if (!resp.ok) {
    console.error("[sentry-webhook] Telegram send failed", {
      status: resp.status,
      body: text.slice(0, 500),
    });
    return { ok: false as const, reason: "telegram_api_error", status: resp.status };
  }

  return { ok: true as const };
}

async function sendAlertEmail(opts: {
  title: string;
  level: string;
  issueUrl: string;
  issueId: string;
  file: string;
}) {
  const to = process.env.SENTRY_ALERT_EMAIL_TO ?? "hello@xinhandshine.com";

  try {
    await sendEmail({
      to,
      subject: `[Sentry][${opts.level}] ${opts.title}`,
      text: [
        "Sentry Alert — xinhandshine.com",
        `Error: ${opts.title}`,
        `Level: ${opts.level}`,
        opts.file ? `Location: ${opts.file}` : null,
        opts.issueId ? `Issue ID: ${opts.issueId}` : null,
        opts.issueUrl ? `Sentry: ${opts.issueUrl}` : null,
      ].filter(Boolean).join("\n"),
      html: `
        <h2>Sentry Alert — xinhandshine.com</h2>
        <p><strong>Error:</strong> ${opts.title}</p>
        <p><strong>Level:</strong> ${opts.level}</p>
        ${opts.file ? `<p><strong>Location:</strong> ${opts.file}</p>` : ""}
        ${opts.issueId ? `<p><strong>Issue ID:</strong> ${opts.issueId}</p>` : ""}
        ${opts.issueUrl ? `<p><a href="${opts.issueUrl}">View in Sentry</a></p>` : ""}
      `.trim(),
    });
    return { ok: true as const };
  } catch (error) {
    console.error("[sentry-webhook] Email send failed", error);
    return { ok: false as const, reason: "email_send_failed" };
  }
}

function validateSignature(rawBody: string, signature: string, secret: string): boolean {
  const expected =
    "sha256=" +
    crypto.createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const secret = process.env.SENTRY_INCOMING_WEBHOOK_SECRET;

  // Validate signature if secret is configured; reject unsigned requests when secret exists
  const signature = req.headers.get("sentry-hook-signature") ?? "";
  if (secret) {
    if (!validateSignature(rawBody, signature, secret)) {
      console.warn("[sentry-webhook] Invalid signature", {
        hasSignature: Boolean(signature),
      });
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
  } else if (!process.env.SENTRY_WEBHOOK_TOKEN) {
    // No secret AND no token — webhook not configured at all
    console.error("[sentry-webhook] No webhook secret or token configured. Set SENTRY_INCOMING_WEBHOOK_SECRET in Vercel env vars.");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  } else {
    // Fallback: verify via bearer token in query string (Sentry custom webhooks)
    const url = new URL(req.url);
    const token = url.searchParams.get("token");
    if (token !== process.env.SENTRY_WEBHOOK_TOKEN) {
      console.warn("[sentry-webhook] Invalid token param");
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    console.warn("[sentry-webhook] Invalid JSON payload");
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Only handle issue alerts (new errors)
  const action = payload.action as string | undefined;
  if (action !== "created" && action !== "triggered") {
    console.log("[sentry-webhook] Skipped action", { action });
    return NextResponse.json({ ok: true, skipped: true, reason: "action_not_forwarded", action });
  }

  const data = (payload.data ?? {}) as Record<string, unknown>;
  const issue = (data.issue ?? {}) as Record<string, unknown>;
  const event = (data.event ?? issue) as Record<string, unknown>;

  const title = (issue.title ?? event.title ?? "Unknown error") as string;
  const level = ((issue.level ?? event.level ?? "error") as string).toUpperCase();
  const issueUrl = (issue.web_url ?? issue.url ?? "") as string;
  const issueId = (issue.id ?? issue.short_id ?? "") as string;

  // Extract file + line from stack trace
  const exception = event.exception as Record<string, unknown> | undefined;
  const frames = (exception?.values as Array<Record<string, unknown>>)?.[0]
    ?.stacktrace as Record<string, unknown> | undefined;
  const topFrame = (frames?.frames as Array<Record<string, unknown>>)?.at(-1);
  const file = topFrame ? `${topFrame.filename ?? ""}:${topFrame.lineno ?? ""}` : "";

  const levelEmoji =
    level === "FATAL" || level === "ERROR"
      ? "🚨"
      : level === "WARNING"
        ? "⚠️"
        : "ℹ️";

  const lines = [
    `${levelEmoji} *Sentry Alert — xinhandshine\\.com*`,
    "",
    `*Error:* ${escape(title)}`,
    `*Level:* ${escape(level)}`,
    file ? `*Location:* \`${escape(file)}\`` : null,
    issueUrl ? `*Issue:* [View in Sentry](${escape(issueUrl)})` : null,
    "",
    `Reply with *"investigate ${escape(String(issueId))}"* to have the engineering agent analyze and propose a fix\\.`,
  ]
    .filter(Boolean)
    .join("\n");

  const [tg, email] = await Promise.all([
    sendTelegram(lines),
    sendAlertEmail({ title, level, issueUrl, issueId: String(issueId), file }),
  ]);

  if (!tg.ok && !email.ok) {
    return NextResponse.json(
      { ok: false, forwarded: false, telegramReason: tg.reason, emailReason: email.reason },
      { status: 500 },
    );
  }

  console.log("[sentry-webhook] Forwarded alert", {
    action,
    level,
    issueId: issueId || undefined,
    telegramForwarded: tg.ok,
    emailForwarded: email.ok,
  });

  return NextResponse.json({ ok: true, forwarded: true, telegramForwarded: tg.ok, emailForwarded: email.ok });
}
