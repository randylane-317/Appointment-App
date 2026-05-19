import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { sendBookingConfirmation } from "@/lib/email";

export async function POST(request: Request) {
  const internalKey = request.headers.get("x-internal-key");
  if (internalKey !== process.env.INTERNAL_API_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { bookingId } = await request.json();
  const supabase = await createAdminClient();

  const { data: booking } = await supabase
    .from("bookings")
    .select("*, business:businesses(name, phone), service:services(name), staff:staff(name)")
    .eq("id", bookingId)
    .single();

  if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });

  try {
    await sendBookingConfirmation(booking as any);
    return NextResponse.json({ sent: true });
  } catch (err: any) {
    console.error("Email error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
