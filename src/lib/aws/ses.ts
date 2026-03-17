import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";

const ses = new SESv2Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const FROM_EMAIL = process.env.AWS_SES_FROM_EMAIL!; // e.g. "Xinh & Shine Hair Lab <bookings@xinhandshine.com>"

interface SendEmailOpts {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

export async function sendEmail(opts: SendEmailOpts) {
  const toAddresses = Array.isArray(opts.to) ? opts.to : [opts.to];

  const command = new SendEmailCommand({
    FromEmailAddress: FROM_EMAIL,
    Destination: {
      ToAddresses: toAddresses,
    },
    Content: {
      Simple: {
        Subject: { Data: opts.subject, Charset: "UTF-8" },
        Body: {
          Html: { Data: opts.html, Charset: "UTF-8" },
          ...(opts.text
            ? { Text: { Data: opts.text, Charset: "UTF-8" } }
            : {}),
        },
      },
    },
    ...(opts.replyTo
      ? { ReplyToAddresses: [opts.replyTo] }
      : {}),
  });

  return ses.send(command);
}
