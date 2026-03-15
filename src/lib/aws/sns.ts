import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";

const sns = new SNSClient({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

interface SendSmsOpts {
  phoneNumber: string; // E.164 format: +1XXXXXXXXXX
  message: string;
}

/**
 * Send an SMS via AWS SNS.
 * Phone number must be in E.164 format (e.g. +16125551234).
 */
export async function sendSms(opts: SendSmsOpts) {
  const command = new PublishCommand({
    PhoneNumber: opts.phoneNumber,
    Message: opts.message,
    MessageAttributes: {
      "AWS.SNS.SMS.SenderID": {
        DataType: "String",
        StringValue: "XinhShine",
      },
      "AWS.SNS.SMS.SMSType": {
        DataType: "String",
        StringValue: "Transactional",
      },
    },
  });

  return sns.send(command);
}

/**
 * Format a booking reminder SMS message.
 */
export function bookingReminderSms(data: {
  customerName: string;
  serviceName: string;
  date: string;
  time: string;
  lang: "en" | "vi";
}): string {
  if (data.lang === "vi") {
    return `Xinh & Shine Hair Lab: Xin chào ${data.customerName}, nhắc nhở lịch hẹn ${data.serviceName} vào ${data.date} lúc ${data.time}. Liên hệ chúng tôi nếu cần thay đổi.`;
  }
  return `Xinh & Shine Hair Lab: Hi ${data.customerName}, reminder for your ${data.serviceName} appointment on ${data.date} at ${data.time}. Contact us if you need to make changes.`;
}

/**
 * Format a booking confirmation SMS message.
 */
export function bookingConfirmationSms(data: {
  customerName: string;
  serviceName: string;
  date: string;
  time: string;
  lang: "en" | "vi";
}): string {
  if (data.lang === "vi") {
    return `Xinh & Shine Hair Lab: Xin chào ${data.customerName}, lịch hẹn ${data.serviceName} của bạn vào ${data.date} lúc ${data.time} đã được xác nhận! ✨`;
  }
  return `Xinh & Shine Hair Lab: Hi ${data.customerName}, your ${data.serviceName} appointment on ${data.date} at ${data.time} is confirmed! ✨`;
}
