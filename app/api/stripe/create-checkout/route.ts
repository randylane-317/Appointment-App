import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";

export async function POST(request: Request) {
  try {
    const { bookingId } = await request.json();
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: booking } = await supabase
      .from("bookings")
      .select("*, business:businesses(name, stripe_account_id), service:services(name)")
      .eq("id", bookingId)
      .eq("client_id", user.id)
      .single();

    if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Deposit: ${booking.service?.name || "Service"}`,
              description: `Booking at ${booking.business?.name}`,
            },
            unit_amount: booking.deposit_amount,
          },
          quantity: 1,
        },
      ],
      metadata: {
        booking_id: bookingId,
        client_id: user.id,
      },
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/bookings/${bookingId}?payment=success`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/bookings/${bookingId}?payment=cancelled`,
      customer_email: booking.client_email,
    });

    // Record pending payment
    await supabase.from("payments").insert({
      booking_id: bookingId,
      stripe_checkout_session_id: session.id,
      amount: booking.deposit_amount,
      status: "pending",
    });

    return NextResponse.json({ url: session.url });
  } catch (err: any) {
    console.error("Stripe checkout error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
