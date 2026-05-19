export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/ui/avatar";
import { formatDateTime, formatDuration, formatPrice } from "@/lib/utils";
import { Calendar, Scissors } from "lucide-react";
import type { Booking } from "@/types";

export const metadata = { title: "My Bookings" };

const STATUS_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  confirmed: { bg: "#EBF5EE", color: "#3a8a5a", label: "Confirmed" },
  pending: { bg: "#FEF3C7", color: "#92400e", label: "Pending" },
  completed: { bg: "#F3F4F6", color: "#374151", label: "Completed" },
  cancelled: { bg: "#FEE2E2", color: "#991B1B", label: "Cancelled" },
  no_show: { bg: "#F3F4F6", color: "#6B7280", label: "No show" },
};

export default async function BookingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirect=/bookings");

  const { data: bookings } = await supabase
    .from("bookings")
    .select(`
      *,
      business:businesses(id, name, logo_url, city),
      staff:staff(id, name, avatar_url),
      service:services(id, name, duration)
    `)
    .eq("client_id", user.id)
    .order("start_time", { ascending: false });

  const upcoming = bookings?.filter((b) => new Date(b.start_time) > new Date() && b.status !== "cancelled") || [];
  const past = bookings?.filter((b) => new Date(b.start_time) <= new Date() || b.status === "cancelled") || [];

  return (
    <div className="page-container py-8 max-w-3xl">
      {/* Header */}
      <div className="mb-8">
        <p
          className="mb-1 text-xs font-bold uppercase tracking-widest text-[#D4792A]"
          style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
        >
          Your schedule
        </p>
        <h1
          className="text-4xl font-semibold text-[#1C1410]"
          style={{ fontFamily: "var(--font-cormorant, 'Cormorant Garamond'), Georgia, serif" }}
        >
          My Bookings
        </h1>
      </div>

      {!bookings?.length && (
        <div className="py-20 text-center rounded-2xl bg-white border border-[rgba(28,20,16,0.07)]">
          <Calendar className="size-10 mx-auto mb-4 text-[#d4c8ba]" />
          <h3
            className="text-2xl font-semibold text-[#1C1410]"
            style={{ fontFamily: "var(--font-cormorant, 'Cormorant Garamond'), Georgia, serif" }}
          >
            No bookings yet
          </h3>
          <p
            className="mt-2 text-sm text-[#9a8a7a]"
            style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
          >
            Browse businesses and book your first appointment.
          </p>
          <Link
            href="/search"
            className="mt-5 inline-flex items-center justify-center px-5 py-2.5 rounded-xl text-sm font-medium text-white transition-colors"
            style={{
              background: "#D4792A",
              fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif",
            }}
          >
            Find a business
          </Link>
        </div>
      )}

      {upcoming.length > 0 && (
        <section className="mb-10">
          <h2
            className="mb-4 text-xs font-bold uppercase tracking-widest text-[#9a8a7a]"
            style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
          >
            Upcoming
          </h2>
          <div className="space-y-3">
            {upcoming.map((booking) => (
              <BookingRow key={booking.id} booking={booking as any} showActions />
            ))}
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section>
          <h2
            className="mb-4 text-xs font-bold uppercase tracking-widest text-[#9a8a7a]"
            style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
          >
            Past
          </h2>
          <div className="space-y-3">
            {past.map((booking) => (
              <BookingRow key={booking.id} booking={booking as any} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function BookingRow({ booking, showActions }: { booking: any; showActions?: boolean }) {
  const statusStyle = STATUS_STYLES[booking.status] || STATUS_STYLES.pending;

  return (
    <div
      className="rounded-2xl bg-white overflow-hidden transition-shadow hover:shadow-card-hover"
      style={{ border: "1px solid rgba(28,20,16,0.07)", boxShadow: "0 1px 4px rgba(28,20,16,0.05)" }}
    >
      <div className="flex items-center gap-4 p-4 sm:p-5">
        {/* Logo */}
        <div
          className="flex size-12 items-center justify-center rounded-xl shrink-0 overflow-hidden text-xl"
          style={{ background: "#f0ede8" }}
        >
          {booking.business?.logo_url ? (
            <img src={booking.business.logo_url} alt="" className="size-full object-cover" />
          ) : <Scissors className="size-5 text-[#b8a898]" />}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p
              className="font-semibold text-[#1C1410]"
              style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
            >
              {booking.business?.name}
            </p>
            <span
              className="rounded-full px-2 py-0.5 text-xs font-semibold"
              style={{
                background: statusStyle.bg,
                color: statusStyle.color,
                fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif",
              }}
            >
              {statusStyle.label}
            </span>
          </div>
          <p
            className="text-sm text-[#5a4a3a] mt-0.5"
            style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
          >
            {booking.service?.name}
          </p>
          <div
            className="mt-1.5 flex items-center gap-3 text-xs text-[#9a8a7a] flex-wrap"
            style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
          >
            <span>{formatDateTime(booking.start_time)}</span>
            <span className="text-[#d4c8ba]">·</span>
            <span>{formatDuration(booking.service?.duration || 0)}</span>
            <span className="text-[#d4c8ba]">·</span>
            <span className="font-medium text-[#1C1410]">{formatPrice(booking.price)}</span>
          </div>
        </div>

        {/* Actions */}
        <div
          className="flex items-center gap-2 shrink-0"
          style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
        >
          {booking.status === "completed" && (
            <Link
              href={`/bookings/${booking.id}/review`}
              className="rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors text-[#D4792A] border-[#D4792A]/30 hover:bg-[#D4792A]/8"
            >
              Review
            </Link>
          )}
          {showActions && booking.status === "confirmed" && (
            <Link
              href={`/bookings/${booking.id}`}
              className="rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors text-[#9a8a7a] border-[rgba(28,20,16,0.12)] hover:text-red-600 hover:border-red-200 hover:bg-red-50"
            >
              Cancel
            </Link>
          )}
          <Link
            href={`/bookings/${booking.id}`}
            className="rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors text-[#5a4a3a] border-[rgba(28,20,16,0.12)] hover:border-[rgba(28,20,16,0.2)] hover:bg-[rgba(28,20,16,0.03)]"
          >
            View
          </Link>
        </div>
      </div>
    </div>
  );
}
