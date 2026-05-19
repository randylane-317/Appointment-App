export const dynamic = "force-dynamic";

import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/ui/avatar";
import { formatDateTime, formatDuration, formatPrice } from "@/lib/utils";
import { Calendar, Clock, MapPin, User, Scissors } from "lucide-react";
import { CancelBookingButton } from "@/components/booking/cancel-booking-button";

const STATUS_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  confirmed: { bg: "#EBF5EE", color: "#3a8a5a", label: "Confirmed" },
  pending: { bg: "#FEF3C7", color: "#92400e", label: "Pending" },
  completed: { bg: "#F3F4F6", color: "#374151", label: "Completed" },
  cancelled: { bg: "#FEE2E2", color: "#991B1B", label: "Cancelled" },
  no_show: { bg: "#F3F4F6", color: "#6B7280", label: "No show" },
};

export default async function BookingDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: booking } = await supabase
    .from("bookings")
    .select(`
      *,
      business:businesses(*),
      staff:staff(id, name, avatar_url, title),
      service:services(*),
      payment:payments(*)
    `)
    .eq("id", params.id)
    .eq("client_id", user.id)
    .single();

  if (!booking) notFound();

  const isUpcoming = new Date(booking.start_time) > new Date();
  const statusStyle = STATUS_STYLES[booking.status] || STATUS_STYLES.pending;

  return (
    <div className="page-container max-w-2xl py-8 space-y-6">
      {/* Back + status */}
      <div className="flex items-center gap-3">
        <Link
          href="/bookings"
          className="text-sm text-[#9a8a7a] hover:text-[#5a4a3a] transition-colors"
          style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
        >
          ← Bookings
        </Link>
        <span
          className="rounded-full px-2.5 py-1 text-xs font-semibold"
          style={{ background: statusStyle.bg, color: statusStyle.color, fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
        >
          {statusStyle.label}
        </span>
      </div>

      <h1
        className="text-4xl font-semibold text-[#1C1410]"
        style={{ fontFamily: "var(--font-cormorant, 'Cormorant Garamond'), Georgia, serif" }}
      >
        Booking Details
      </h1>

      {/* Main card */}
      <div
        className="rounded-2xl bg-white overflow-hidden"
        style={{ border: "1px solid rgba(28,20,16,0.08)", boxShadow: "0 2px 12px rgba(28,20,16,0.06)" }}
      >
        {/* Business header */}
        <div className="flex items-center gap-4 p-5 border-b border-[rgba(28,20,16,0.07)]">
          <div
            className="size-12 rounded-xl overflow-hidden flex items-center justify-center text-2xl shrink-0"
            style={{ background: "#f0ede8" }}
          >
            {booking.business?.logo_url ? (
              <img src={booking.business.logo_url} alt="" className="size-full object-cover" />
          ) : <Scissors className="size-5 text-[#b8a898]" />}
          </div>
          <div>
            <p
              className="font-semibold text-[#1C1410]"
              style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
            >
              {booking.business?.name}
            </p>
            {booking.business?.city && (
              <p
                className="text-sm text-[#9a8a7a] flex items-center gap-1 mt-0.5"
                style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
              >
                <MapPin className="size-3.5" />
                {booking.business.city}
              </p>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="p-5 space-y-4">
          <Row label="Service" value={booking.service?.name} />
          <Row label="Date & Time" value={formatDateTime(booking.start_time)} icon={<Calendar className="size-4 text-[#b8a898]" />} />
          <Row label="Duration" value={formatDuration(booking.service?.duration || 0)} icon={<Clock className="size-4 text-[#b8a898]" />} />
          <div className="flex items-center justify-between">
            <span
              className="text-sm text-[#9a8a7a] flex items-center gap-1.5"
              style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
            >
              <User className="size-4 text-[#b8a898]" />
              Staff
            </span>
            <div className="flex items-center gap-2">
              <Avatar src={booking.staff?.avatar_url} name={booking.staff?.name} size="xs" />
              <span
                className="text-sm font-medium text-[#1C1410]"
                style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
              >
                {booking.staff?.name}
              </span>
            </div>
          </div>
          {booking.notes && <Row label="Notes" value={booking.notes} />}
        </div>

        {/* Payment */}
        <div className="px-5 pb-5 pt-4 border-t border-[rgba(28,20,16,0.07)] space-y-3">
          <Row label="Total" value={formatPrice(booking.price)} valueClass="font-bold text-[#1C1410]" />
          {booking.deposit_amount > 0 && (
            <Row label="Deposit" value={formatPrice(booking.deposit_amount)} valueClass="text-[#D4792A] font-medium" />
          )}
          {booking.payment && (
            <div className="flex items-center justify-between">
              <span
                className="text-sm text-[#9a8a7a]"
                style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
              >
                Payment
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                style={{
                  background: booking.payment.status === "paid" ? "#EBF5EE" : "#FEF3C7",
                  color: booking.payment.status === "paid" ? "#3a8a5a" : "#92400e",
                  fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif",
                }}
              >
                {booking.payment.status}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        {booking.status === "completed" && (
          <Link
            href={`/bookings/${booking.id}/review`}
            className="flex-1 flex items-center justify-center px-5 py-3 rounded-xl text-sm font-medium text-white transition-colors"
            style={{ background: "#D4792A", fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
          >
            Leave a review
          </Link>
        )}
        {isUpcoming && booking.status === "confirmed" && (
          <CancelBookingButton bookingId={booking.id} />
        )}
        <Link
          href={`/business/${booking.business_id}`}
          className="flex-1 flex items-center justify-center px-5 py-3 rounded-xl text-sm font-medium transition-colors"
          style={{
            border: "1.5px solid rgba(28,20,16,0.12)",
            color: "#5a4a3a",
            fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif",
          }}
        >
          View business
        </Link>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  icon,
  valueClass,
}: {
  label: string;
  value: string | null | undefined;
  icon?: React.ReactNode;
  valueClass?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span
        className="text-sm text-[#9a8a7a] flex items-center gap-1.5 shrink-0"
        style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
      >
        {icon}
        {label}
      </span>
      <span
        className={`text-sm font-medium text-[#1C1410] text-right ${valueClass || ""}`}
        style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
      >
        {value || "—"}
      </span>
    </div>
  );
}
