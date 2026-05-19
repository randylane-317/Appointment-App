export const dynamic = "force-dynamic";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CalendarView } from "@/components/business/calendar-view";
import type { Booking, Staff } from "@/types";

export const metadata = { title: "Calendar" };

export default async function CalendarPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("owner_id", user.id)
    .single();

  if (!business) redirect("/dashboard");

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const endOfMonth = new Date(startOfMonth);
  endOfMonth.setMonth(endOfMonth.getMonth() + 1);

  const [{ data: bookings }, { data: staff }] = await Promise.all([
    supabase
      .from("bookings")
      .select(`
        *,
        service:services(name, duration),
        staff:staff(name, avatar_url),
        client:users(full_name)
      `)
      .eq("business_id", business.id)
      .gte("start_time", startOfMonth.toISOString())
      .lt("start_time", endOfMonth.toISOString())
      .order("start_time"),
    supabase.from("staff").select("id, name, avatar_url").eq("business_id", business.id).eq("is_active", true),
  ]);

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
        <p className="text-sm text-gray-500 mt-1">View and manage all bookings</p>
      </div>
      <CalendarView
        bookings={(bookings || []) as any[]}
        staff={(staff || []) as Pick<Staff, "id" | "name" | "avatar_url">[]}
        businessId={business.id}
      />
    </div>
  );
}
