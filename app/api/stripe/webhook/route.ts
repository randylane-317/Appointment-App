import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/server";
import type Stripe from "stripe";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook error: ${err.message}` }, { status: 400 });
  }

  const supabase = await createAdminClient();

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const bookingId = session.metadata?.booking_id;

    if (bookingId) {
      // Update payment status
      await supabase
        .from("payments")
        .update({ status: "paid", stripe_payment_intent_id: session.payment_intent as string })
        .eq("stripe_checkout_session_id", session.id);

      // Update booking status to confirmed
      await supabase
        .from("bookings")
        .update({ status: "confirmed" })
        .eq("id", bookingId);

      // Trigger confirmation email
      const { data: booking } = await supabase
        .from("bookings")
        .select("*, service:services(name), staff:staff(name), business:businesses(name)")
        .eq("id", bookingId)
        .single();

      if (booking) {
        await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/notifications/booking-confirmed`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-internal-key": process.env.INTERNAL_API_KEY || "" },
          body: JSON.stringify({ bookingId }),
        }).catch(console.error);
      }
    }
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.metadata?.booking_id) {
      await supabase
        .from("payments")
        .update({ status: "failed" })
        .eq("stripe_checkout_session_id", session.id);
    }
  }

  return NextResponse.json({ received: true });
}

export const dynamic = "force-dynamic";
