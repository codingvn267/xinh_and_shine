interface BookingEmailData {
  customerName: string;
  serviceName: string;
  date: string;
  time: string;
  stylistName?: string;
  lang: "en" | "vi";
}

export function bookingConfirmationHtml(data: BookingEmailData): string {
  const isVi = data.lang === "vi";
  const stylistLine = data.stylistName
    ? `<p><strong>${isVi ? "Thợ làm tóc" : "Stylist"}:</strong> ${data.stylistName}</p>`
    : "";

  return `
<!DOCTYPE html>
<html lang="${data.lang}">
<head><meta charset="UTF-8"></head>
<body style="font-family:'Be Vietnam Pro',Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#333;">
  <div style="text-align:center;padding:20px 0;border-bottom:2px solid #e91e8c;">
    <h1 style="color:#e91e8c;margin:0;">Xinh & Shine Hair Lab</h1>
  </div>
  <div style="padding:24px 0;">
    <h2>${isVi ? "Xác nhận đặt lịch" : "Booking Confirmed"} ✨</h2>
    <p>${isVi ? "Xin chào" : "Hi"} ${data.customerName},</p>
    <p>${isVi ? "Lịch hẹn của bạn đã được xác nhận:" : "Your appointment has been confirmed:"}</p>
    <div style="background:#fdf2f8;border-radius:12px;padding:16px;margin:16px 0;">
      <p><strong>${isVi ? "Dịch vụ" : "Service"}:</strong> ${data.serviceName}</p>
      <p><strong>${isVi ? "Ngày" : "Date"}:</strong> ${data.date}</p>
      <p><strong>${isVi ? "Giờ" : "Time"}:</strong> ${data.time}</p>
      ${stylistLine}
    </div>
    <p>${isVi ? "Hẹn gặp bạn!" : "See you there!"}</p>
  </div>
  <div style="border-top:1px solid #eee;padding-top:12px;font-size:12px;color:#999;text-align:center;">
    Xinh & Shine Hair Lab · New Hope, MN
  </div>
</body>
</html>`.trim();
}

export function bookingReminderHtml(data: BookingEmailData): string {
  const isVi = data.lang === "vi";

  return `
<!DOCTYPE html>
<html lang="${data.lang}">
<head><meta charset="UTF-8"></head>
<body style="font-family:'Be Vietnam Pro',Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#333;">
  <div style="text-align:center;padding:20px 0;border-bottom:2px solid #e91e8c;">
    <h1 style="color:#e91e8c;margin:0;">Xinh & Shine Hair Lab</h1>
  </div>
  <div style="padding:24px 0;">
    <h2>${isVi ? "Nhắc nhở lịch hẹn" : "Appointment Reminder"} ⏰</h2>
    <p>${isVi ? "Xin chào" : "Hi"} ${data.customerName},</p>
    <p>${isVi ? "Đây là lời nhắc cho lịch hẹn sắp tới của bạn:" : "This is a reminder for your upcoming appointment:"}</p>
    <div style="background:#fdf2f8;border-radius:12px;padding:16px;margin:16px 0;">
      <p><strong>${isVi ? "Dịch vụ" : "Service"}:</strong> ${data.serviceName}</p>
      <p><strong>${isVi ? "Ngày" : "Date"}:</strong> ${data.date}</p>
      <p><strong>${isVi ? "Giờ" : "Time"}:</strong> ${data.time}</p>
    </div>
    <p>${isVi ? "Nếu bạn cần thay đổi, vui lòng liên hệ chúng tôi." : "If you need to make changes, please contact us."}</p>
  </div>
  <div style="border-top:1px solid #eee;padding-top:12px;font-size:12px;color:#999;text-align:center;">
    Xinh & Shine Hair Lab · New Hope, MN
  </div>
</body>
</html>`.trim();
}

export function giftCardPurchaseHtml(opts: {
  recipientName: string;
  senderName?: string;
  amount: string;
  code: string;
  message?: string;
  lang: "en" | "vi";
}): string {
  const isVi = opts.lang === "vi";
  const msgLine = opts.message
    ? `<p style="font-style:italic;padding:12px;background:#fff;border-radius:8px;">"${opts.message}"</p>`
    : "";

  return `
<!DOCTYPE html>
<html lang="${opts.lang}">
<head><meta charset="UTF-8"></head>
<body style="font-family:'Be Vietnam Pro',Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#333;">
  <div style="text-align:center;padding:20px 0;border-bottom:2px solid #e91e8c;">
    <h1 style="color:#e91e8c;margin:0;">Xinh & Shine Hair Lab</h1>
  </div>
  <div style="padding:24px 0;">
    <h2>${isVi ? "Bạn nhận được Gift Card!" : "You received a Gift Card!"} 🎁</h2>
    <p>${isVi ? "Xin chào" : "Hi"} ${opts.recipientName},</p>
    <p>${opts.senderName ? `${opts.senderName} ${isVi ? "đã tặng bạn" : "sent you"} ` : ""}${isVi ? "một Gift Card trị giá" : "a gift card worth"} <strong>${opts.amount}</strong>!</p>
    ${msgLine}
    <div style="background:#fdf2f8;border-radius:12px;padding:16px;margin:16px 0;text-align:center;">
      <p style="font-size:12px;margin:0;">${isVi ? "Mã của bạn" : "Your code"}</p>
      <p style="font-size:24px;font-weight:bold;letter-spacing:2px;color:#e91e8c;margin:8px 0;">${opts.code}</p>
    </div>
  </div>
  <div style="border-top:1px solid #eee;padding-top:12px;font-size:12px;color:#999;text-align:center;">
    Xinh & Shine Hair Lab · New Hope, MN
  </div>
</body>
</html>`.trim();
}
