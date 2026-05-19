export const dynamic = "force-dynamic";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BusinessProfile } from "@/components/client/business-profile";
import type { Business, Service, Staff, BusinessHours } from "@/types";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data } = await supabase.from("businesses").select("name, description").eq("id", params.id).single();
  if (!data) return { title: "Business Not Found" };
  return { title: data.name, description: data.description };
}

export default async function BusinessProfilePage({ params }: { params: { id: string } }) {
  const supabase = await createClient();

  const [
    { data: business },
    { data: services },
    { data: staff },
    { data: hours },
    { data: reviews },
    { data: photos },
  ] = await Promise.all([
    supabase.from("businesses").select("*").eq("id", params.id).single(),
    supabase.from("services").select("*").eq("business_id", params.id).eq("is_active", true).order("name"),
    supabase.from("staff").select("*, working_hours(*), staff_services(*, service:services(*))").eq("business_id", params.id).eq("is_active", true),
    supabase.from("business_hours").select("*").eq("business_id", params.id).order("day_of_week"),
    supabase.from("reviews").select("*, client:users(full_name, avatar_url), staff:staff(name)").eq("business_id", params.id).order("created_at", { ascending: false }).limit(10),
    supabase.from("business_photos").select("*").eq("business_id", params.id).order("sort_order"),
  ]);

  if (!business) notFound();

  return (
    <BusinessProfile
      business={business as Business}
      services={(services ?? []) as Service[]}
      staff={(staff ?? []) as Staff[]}
      hours={(hours ?? []) as BusinessHours[]}
      reviews={reviews ?? []}
      photos={photos ?? []}
    />
  );
}
