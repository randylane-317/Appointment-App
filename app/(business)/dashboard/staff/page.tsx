export const dynamic = "force-dynamic";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { StaffManager } from "@/components/business/staff-manager";
import type { Service, Staff } from "@/types";

export const metadata = { title: "Staff" };

export default async function StaffPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("owner_id", user.id)
    .single();

  if (!business) redirect("/dashboard");

  const [{ data: staff }, { data: services }] = await Promise.all([
    supabase
      .from("staff")
      .select("*, working_hours(*), staff_services(service_id)")
      .eq("business_id", business.id)
      .order("name"),
    supabase
      .from("services")
      .select("id, name")
      .eq("business_id", business.id)
      .eq("is_active", true),
  ]);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Staff</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your team and their availability</p>
      </div>
      <StaffManager
        businessId={business.id}
        staff={(staff || []) as Staff[]}
        services={(services || []) as Pick<Service, "id" | "name">[]}
      />
    </div>
  );
}
