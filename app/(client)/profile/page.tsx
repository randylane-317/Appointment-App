export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/ui/avatar";
import { LayoutDashboard, Calendar, Settings, LogOut, ChevronRight } from "lucide-react";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("users").select("*").eq("id", user.id).single();

  const { count: bookingCount } = await supabase
    .from("bookings")
    .select("*", { count: "exact", head: true })
    .eq("client_id", user.id);

  const isOwner = profile?.role === "business_owner";

  return (
    <div className="page-container max-w-lg py-8 space-y-6">
      {/* Header */}
      <div>
        <p
          className="mb-1 text-xs font-bold uppercase tracking-widest text-[#D4792A]"
          style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
        >
          Account
        </p>
        <h1
          className="text-4xl font-semibold text-[#1C1410]"
          style={{ fontFamily: "var(--font-cormorant, 'Cormorant Garamond'), Georgia, serif" }}
        >
          Profile
        </h1>
      </div>

      {/* User card */}
      <div
        className="rounded-2xl bg-white p-5 flex items-center gap-4"
        style={{ border: "1px solid rgba(28,20,16,0.08)", boxShadow: "0 2px 8px rgba(28,20,16,0.05)" }}
      >
        <Avatar src={profile?.avatar_url} name={profile?.full_name || ""} size="xl" />
        <div className="flex-1 min-w-0">
          <p
            className="text-lg font-semibold text-[#1C1410] truncate"
            style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
          >
            {profile?.full_name || "Anonymous"}
          </p>
          <p
            className="text-sm text-[#9a8a7a] truncate"
            style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
          >
            {profile?.email}
          </p>
          <span
            className="mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold"
            style={{
              background: isOwner ? "#EBF5EE" : "#F8F5F0",
              color: isOwner ? "#3a8a5a" : "#7a6a5a",
              border: `1px solid ${isOwner ? "rgba(58,138,90,0.2)" : "rgba(28,20,16,0.08)"}`,
              fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif",
            }}
          >
            {isOwner ? "Business Owner" : "Client"}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { num: bookingCount || 0, label: "Bookings" },
          { num: 0, label: "Reviews" },
        ].map(({ num, label }) => (
          <div
            key={label}
            className="rounded-2xl bg-white p-5 text-center"
            style={{ border: "1px solid rgba(28,20,16,0.08)" }}
          >
            <p
              className="text-4xl font-semibold text-[#D4792A]"
              style={{ fontFamily: "var(--font-cormorant, 'Cormorant Garamond'), Georgia, serif" }}
            >
              {num}
            </p>
            <p
              className="mt-1 text-xs font-medium text-[#9a8a7a] uppercase tracking-widest"
              style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
            >
              {label}
            </p>
          </div>
        ))}
      </div>

      {/* Menu */}
      <div
        className="rounded-2xl bg-white overflow-hidden"
        style={{ border: "1px solid rgba(28,20,16,0.08)", boxShadow: "0 2px 8px rgba(28,20,16,0.05)" }}
      >
        <MenuItem href="/bookings" icon={<Calendar size={18} className="text-[#D4792A]" />} label="My bookings" />
        {isOwner && (
          <MenuItem href="/dashboard" icon={<LayoutDashboard size={18} className="text-[#D4792A]" />} label="Business Dashboard" badge="Owner" />
        )}
        <MenuItem href="/profile/settings" icon={<Settings size={18} className="text-[#9a8a7a]" />} label="Account settings" />
      </div>

      {/* Sign out */}
      <form action="/auth/signout" method="post">
        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-colors text-red-500 hover:bg-red-50"
          style={{
            border: "1.5px solid rgba(239,68,68,0.2)",
            fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif",
          }}
        >
          <LogOut size={16} />
          Sign out
        </button>
      </form>
    </div>
  );
}

function MenuItem({
  href,
  icon,
  label,
  badge,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  badge?: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-[rgba(28,20,16,0.03)]"
      style={{ borderBottom: "1px solid rgba(28,20,16,0.06)" }}
    >
      <div
        className="flex size-9 items-center justify-center rounded-xl"
        style={{ background: "#F8F5F0" }}
      >
        {icon}
      </div>
      <span
        className="flex-1 text-sm font-medium text-[#1C1410]"
        style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
      >
        {label}
      </span>
      {badge && (
        <span
          className="rounded-full px-2 py-0.5 text-xs font-semibold"
          style={{
            background: "#EBF5EE",
            color: "#3a8a5a",
            fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif",
          }}
        >
          {badge}
        </span>
      )}
      <ChevronRight size={16} className="text-[#b8a898]" />
    </Link>
  );
}
