export const dynamic = "force-dynamic";
import React from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { BookingStatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatPrice } from "@/lib/utils";
import { DollarSign, Calendar, Users, Star, TrendingUp, ArrowRight, Scissors, UserPlus, Settings } from "lucide-react";

export const metadata = { title: "Dashboard Overview" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: business } = await supabase
    .from("businesses")
    .select("*")
    .eq("owner_id", user.id)
    .single();

  if (!business) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-24 text-center px-6">
        <div className="text-5xl mb-4">🏪</div>
        <h2 className="text-2xl font-bold text-gray-900">Set up your business</h2>
        <p className="mt-2 text-gray-500 max-w-md">
          Create your business profile to start accepting bookings on Appointly.
        </p>
        <Button asChild className="mt-6">
          <Link href="/dashboard/settings">Create your business profile</Link>
        </Button>
      </div>
    );
  }

  // Stats
  const [
    { count: totalBookings },
    { data: recentBookings },
    { count: totalClients },
    { data: revenueData },
  ] = await Promise.all([
    supabase.from("bookings").select("*", { count: "exact", head: true }).eq("business_id", business.id),
    supabase
      .from("bookings")
      .select("*, service:services(name), staff:staff(name), client:users(full_name)")
      .eq("business_id", business.id)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase.from("bookings").select("client_id", { count: "exact", head: true }).eq("business_id", business.id),
    supabase
      .from("bookings")
      .select("price")
      .eq("business_id", business.id)
      .eq("status", "completed"),
  ]);

  const totalRevenue = (revenueData || []).reduce((sum: number, b: any) => sum + b.price, 0);

  const stats = [
    { label: "Total bookings", value: totalBookings || 0, icon: Calendar, color: "text-brand-600", bg: "bg-brand-50" },
    { label: "Revenue earned", value: formatPrice(totalRevenue), icon: DollarSign, color: "text-green-600", bg: "bg-green-50" },
    { label: "Total clients", value: totalClients || 0, icon: Users, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "Avg rating", value: business.average_rating ? `${Number(business.average_rating).toFixed(1)} ★` : "—", icon: Star, color: "text-yellow-600", bg: "bg-yellow-50" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back 👋</h1>
        <p className="text-gray-500 text-sm mt-0.5">{business.name}</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label}>
            <div className="flex items-start gap-3">
              <div className={`flex size-9 items-center justify-center rounded-xl ${bg}`}>
                <Icon className={`size-4.5 ${color}`} />
              </div>
              <div>
                <p className="text-xs text-gray-500">{label}</p>
                <p className="text-xl font-bold text-gray-900">{value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Recent bookings */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-900">Recent bookings</h2>
          <Link href="/dashboard/calendar" className="text-sm text-brand-600 hover:underline flex items-center gap-1">
            View calendar <ArrowRight className="size-3.5" />
          </Link>
        </div>

        {!recentBookings?.length ? (
          <Card className="text-center py-8">
            <Calendar className="size-10 mx-auto mb-2 text-gray-300" />
            <p className="text-gray-500">No bookings yet.</p>
            <p className="text-sm text-gray-400 mt-1">Share your booking link to get started.</p>
          </Card>
        ) : (
          <Card padding="none">
            <div className="divide-y divide-gray-100">
              {(recentBookings as any[]).map((booking) => (
                <div key={booking.id} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {booking.client?.full_name || booking.client_name}
                      </p>
                      <BookingStatusBadge status={booking.status} />
                    </div>
                    <p className="text-xs text-gray-500">
                      {booking.service?.name} • {booking.staff?.name}
                    </p>
                    <p className="text-xs text-gray-400">{formatDateTime(booking.start_time)}</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900 shrink-0">{formatPrice(booking.price)}</p>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <QuickAction href="/dashboard/services" label="Add a service" icon={<Scissors className="size-5" />} />
        <QuickAction href="/dashboard/staff" label="Add staff" icon={<UserPlus className="size-5" />} />
        <QuickAction href="/dashboard/settings" label="Edit profile" icon={<Settings className="size-5" />} />
      </div>
    </div>
  );
}

function QuickAction({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  return (
    <Link href={href}>
      <Card hover padding="sm" className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-xl bg-gray-100 text-gray-600 shrink-0">
          {icon}
        </div>
        <span className="text-sm font-medium text-gray-900">{label}</span>
        <ArrowRight className="size-4 text-gray-400 ml-auto" />
      </Card>
    </Link>
  );
}
