import { Resend } from "resend";
import { formatDateTime, formatPrice } from "@/lib/utils";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = "Appointly <noreply@appointly.app>";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

function baseTemplate(title: string, accentColor: string, emoji: string, subtitle: string, bodyHtml: string, ctaHref: string, ctaLabel: string): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head><body style="margin:0;padding:0;background:#f9fafb;font-family:system-ui,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
  <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.08)">
    <tr><td style="padding:28px 32px;text-align:center;background:#fff">
      <span style="display:inline-block;background:#db2777;border-radius:12px;padding:8px 18px;font-size:20px;font-weight:700;color:#fff">Appointly</span>
    </td></tr>
    <tr><td style="padding:0 32px 24px">
      <div style="background:${accentColor};border-radius:12px;padding:20px;text-align:center;margin-bottom:20px">
        <div style="font-size:36px">${emoji}</div>
        <h1 style="margin:8px 0 4px;font-size:22px;font-weight:700;color:#111">${title}</h1>
        <p style="margin:0;color:#6b7280;font-size:14px">${subtitle}</p>
      </div>
      ${bodyHtml}
      <div style="text-align:center;margin:24px 0">
        <a href="${ctaHref}" style="display:inline-block;background:#db2777;color:#fff;padding:12px 32px;border-radius:12px;text-decoration:none;font-weight:600;font-size:15px">${ctaLabel}</a>
      </div>
    </td></tr>
    <tr><td style="padding:16px 32px;border-top:1px solid #f3f4f6;text-align:center">
      <p style="margin:0;color:#9ca3af;font-size:12px">© ${new Date().getFullYear()} Appointly · All rights reserved</p>
    </td></tr>
  </table>
  </td></tr></table>
</body></html>`;
}

function detailsTable(rows: [string, string][]): string {
  const rowsHtml = rows
    .map(([label, value]) => `<tr><td style="padding:6px 0;color:#6b7280;font-size:14px;width:40%">${label}</td><td style="padding:6px 0;color:#111;font-size:14px;font-weight:500">${value}</td></tr>`)
    .join("");
  return `<table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border-radius:12px;padding:16px 20px;margin-bottom:20px"><tbody>${rowsHtml}</tbody></table>`;
}

export async function sendBookingConfirmation(booking: {
  id: string;
  client_email: string;
  client_name: string;
  start_time: string;
  price: number;
  deposit_amount: number;
  business: { name: string };
  service: { name: string };
  staff: { name: string };
}) {
  const rows: [string, string][] = [
    ["Service", booking.service.name],
    ["Date & Time", formatDateTime(booking.start_time)],
    ["Staff", booking.staff.name],
    ["Total", formatPrice(booking.price)],
  ];
  if (booking.deposit_amount > 0) {
    rows.push(["Deposit paid", formatPrice(booking.deposit_amount)]);
  }

  const html = baseTemplate(
    "Booking Confirmed!",
    "#f0fdf4",
    "✅",
    "Your appointment is all set",
    `<p style="color:#374151;font-size:15px;margin-bottom:16px">Hi ${booking.client_name}, your booking at <strong>${booking.business.name}</strong> is confirmed.</p>${detailsTable(rows)}`,
    `${APP_URL}/bookings/${booking.id}`,
    "View booking details"
  );

  return resend.emails.send({
    from: FROM,
    to: booking.client_email,
    subject: `Booking confirmed at ${booking.business.name}`,
    html,
  });
}

export async function sendBookingReminder(booking: {
  id: string;
  client_email: string;
  client_name: string;
  start_time: string;
  business: { name: string; phone?: string | null };
  service: { name: string };
  staff: { name: string };
}) {
  const rows: [string, string][] = [
    ["Service", booking.service.name],
    ["Date & Time", formatDateTime(booking.start_time)],
    ["Staff", booking.staff.name],
  ];
  if (booking.business.phone) rows.push(["Phone", booking.business.phone]);

  const html = baseTemplate(
    "Appointment Tomorrow!",
    "#fdf2f8",
    "⏰",
    "Don't forget your upcoming appointment",
    `<p style="color:#374151;font-size:15px;margin-bottom:16px">Hi ${booking.client_name}, just a reminder about tomorrow's appointment at <strong>${booking.business.name}</strong>.</p>${detailsTable(rows)}`,
    `${APP_URL}/bookings/${booking.id}`,
    "View booking"
  );

  return resend.emails.send({
    from: FROM,
    to: booking.client_email,
    subject: `Reminder: Appointment tomorrow at ${booking.business.name}`,
    html,
  });
}
