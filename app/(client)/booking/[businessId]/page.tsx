export const dynamic = "force-dynamic";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BookingWizard } from "@/components/booking/booking-wizard";
import type { Business, Service, Staff } from "@/types";

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: { businessId: string };
  searchParams: { service?: string; staff?: string };
}) {
  const supabase = await createClient();

  const [{ data: business }, { data: services }, { data: staff }] = await Promise.all([
    supabase.from("businesses").select("*").eq("id", params.businessId).single(),
    supabase.from("services").select("*").eq("business_id", params.businessId).eq("is_active", true).order("name"),
    supabase
      .from("staff")
      .select("*, working_hours(*), staff_services(service_id)")
      .eq("business_id", params.businessId)
      .eq("is_active", true),
  ]);

  if (!business) notFound();

  return (
    <div className="page-container py-6 max-w-2xl">
      <BookingWizard
        business={business as Business}
        services={(services || []) as Service[]}
        staff={(staff || []) as Staff[]}
        preselectedServiceId={searchParams.service}
        preselectedStaffId={searchParams.staff}
      />
    </div>
  );
}
