import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { sendBookingReminder } from "@/lib/email";

// This endpoint should be called by a cron job every hour
export async function POST(request: Request) {
  const authKey = request.headers.get("x-internal-key");
  if (authKey !== process.env.INTERNAL_API_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createAdminClient();
  const now = new Date();
  const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const in25h = new Date(now.getTime() + 25 * 60 * 60 * 1000);

  // Find bookings starting in 24-25 hours that haven't had a reminder sent
  const { data: bookings } = await supabase
    .from("bookings")
    .select("*, business:businesses(name, phone), service:services(name), staff:staff(name)")
    .eq("status", "confirmed")
    .is("reminder_sent_at", null)
    .gte("start_time", in24h.toISOString())
    .lte("start_time", in25h.toISOString());

  let sent = 0;
  for (const booking of bookings || []) {
    try {
      await sendBookingReminder(booking as any);
      await supabase
        .from("bookings")
        .update({ reminder_sent_at: new Date().toISOString() })
        .eq("id", booking.id);
      sent++;
    } catch (err) {
      console.error(`Failed to send reminder for booking ${booking.id}:`, err);
    }
  }

  return NextResponse.json({ sent, total: bookings?.length || 0 });
}
