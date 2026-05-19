export const dynamic = "force-dynamic";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BusinessSettingsForm } from "@/components/business/business-settings-form";
import { HoursForm } from "@/components/business/hours-form";
import type { Business, BusinessHours } from "@/types";

export const metadata = { title: "Business Settings" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: business } = await supabase
    .from("businesses")
    .select("*")
    .eq("owner_id", user.id)
    .single();

  const { data: hours } = business
    ? await supabase.from("business_hours").select("*").eq("business_id", business.id).order("day_of_week")
    : { data: [] };

  return (
    <div className="p-6 max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Business Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your business profile and preferences</p>
      </div>

      <BusinessSettingsForm ownerId={user.id} business={business as Business | null} />

      {business && (
        <HoursForm businessId={business.id} initialHours={(hours || []) as BusinessHours[]} />
      )}
    </div>
  );
}
