"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { StarRating } from "@/components/ui/star-rating";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export default function ReviewPage({ params }: { params: { id: string } }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleSubmit = async () => {
    setLoading(true);

    const { data: booking, error: bookingError } = await supabase
      .from("bookings")
      .select("*, business_id, staff_id, client_id")
      .eq("id", params.id)
      .single();

    if (bookingError || !booking) {
      toast.error("Booking not found");
      setLoading(false);
      return;
    }

    const { error } = await supabase.from("reviews").insert({
      booking_id: params.id,
      business_id: booking.business_id,
      client_id: booking.client_id,
      staff_id: booking.staff_id,
      rating,
      comment: comment || null,
    });

    setLoading(false);
    if (error) {
      toast.error(error.message.includes("unique") ? "You already reviewed this booking" : "Failed to submit review");
      return;
    }

    toast.success("Review submitted! Thank you.");
    router.push("/bookings");
  };

  const ratingLabels = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

  return (
    <div className="page-container max-w-lg py-10 space-y-8">
      {/* Header */}
      <div>
        <Link
          href="/bookings"
          className="text-sm text-[#9a8a7a] hover:text-[#5a4a3a] transition-colors"
          style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
        >
          ← Bookings
        </Link>
        <h1
          className="mt-3 text-4xl font-semibold text-[#1C1410]"
          style={{ fontFamily: "var(--font-cormorant, 'Cormorant Garamond'), Georgia, serif" }}
        >
          Leave a review
        </h1>
        <p
          className="mt-1 text-sm text-[#9a8a7a]"
          style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
        >
          Share your experience to help others find great services
        </p>
      </div>

      {/* Rating card */}
      <div
        className="rounded-2xl bg-white p-6 space-y-6"
        style={{ border: "1px solid rgba(28,20,16,0.08)", boxShadow: "0 2px 12px rgba(28,20,16,0.06)" }}
      >
        {/* Stars */}
        <div>
          <p
            className="text-xs font-bold uppercase tracking-widest text-[#9a8a7a] mb-4"
            style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
          >
            Your rating
          </p>
          <div className="flex flex-col items-center gap-3">
            <StarRating rating={rating} size="md" interactive onChange={setRating} />
            <p
              className="text-base font-semibold text-[#D4792A]"
              style={{ fontFamily: "var(--font-cormorant, 'Cormorant Garamond'), Georgia, serif", fontSize: "20px" }}
            >
              {ratingLabels[rating]}
            </p>
          </div>
        </div>

        {/* Comment */}
        <div>
          <label
            className="block text-xs font-bold uppercase tracking-widest text-[#9a8a7a] mb-3"
            style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
          >
            Your review (optional)
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell others what you loved or what could be improved…"
            rows={4}
            className="w-full rounded-xl px-4 py-3 text-sm text-[#1C1410] placeholder-[#b8a898] resize-none outline-none transition-all"
            style={{
              background: "#F8F5F0",
              border: "1.5px solid rgba(28,20,16,0.1)",
              fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif",
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#D4792A";
              e.target.style.boxShadow = "0 0 0 3px rgba(212,121,42,0.08)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "rgba(28,20,16,0.1)";
              e.target.style.boxShadow = "none";
            }}
          />
        </div>
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-medium text-white transition-colors disabled:opacity-50"
        style={{
          background: loading ? "#bf6820" : "#D4792A",
          fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif",
        }}
      >
        {loading ? (
          <>
            <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Submitting…
          </>
        ) : (
          "Submit review"
        )}
      </button>
    </div>
  );
}
