"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, Scissors, LayoutDashboard, Calendar, LogOut } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export function TopNav() {
  const { profile, loading, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out");
    router.push("/");
    router.refresh();
  };

  const navLink = (href: string, label: string) => {
    const active = pathname === href || (href !== "/" && pathname.startsWith(href));
    return (
      <Link
        href={href}
        style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
        className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
          active
            ? "text-[#D4792A] bg-[#D4792A]/8"
            : "text-[#5a4a3a] hover:text-[#1C1410] hover:bg-[rgba(28,20,16,0.05)]"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <header
      className="sticky top-0 z-30 hidden md:block"
      style={{
        background: "rgba(248,245,240,0.95)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(28,20,16,0.08)",
      }}
    >
      <div className="page-container flex h-16 items-center justify-between">
        {/* Wordmark */}
        <Link href="/" className="inline-flex items-center gap-2.5">
          <div
            className="flex size-8 items-center justify-center rounded-xl"
            style={{ background: "#1C1410" }}
          >
            <Scissors className="size-4 text-[#D4792A]" />
          </div>
          <span
            style={{
              fontFamily: "var(--font-cormorant, 'Cormorant Garamond'), Georgia, serif",
              fontSize: "22px",
              fontWeight: 700,
              fontStyle: "italic",
              color: "#1C1410",
              letterSpacing: "-0.01em",
            }}
          >
            Appointly
          </span>
        </Link>

        {/* Nav links */}
        <nav className="flex items-center gap-0.5">
          {navLink("/search", "Search")}
          {profile?.role === "business_owner" && navLink("/dashboard", "Dashboard")}
          {profile && navLink("/bookings", "Bookings")}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {loading ? (
            <div className="size-8 animate-pulse rounded-full bg-[rgba(28,20,16,0.08)]" />
          ) : profile ? (
            <div className="flex items-center gap-1.5">
              <Link href="/profile">
                <Avatar src={profile.avatar_url} name={profile.full_name || ""} size="sm" />
              </Link>
              <button
                onClick={handleSignOut}
                className="rounded-lg p-2 transition-colors text-[#9a8a7a] hover:text-[#1C1410] hover:bg-[rgba(28,20,16,0.06)]"
                title="Sign out"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
                className="px-4 py-2 text-sm font-medium text-[#5a4a3a] hover:text-[#1C1410] rounded-lg hover:bg-[rgba(28,20,16,0.05)] transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                style={{
                  fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif",
                  background: "#1C1410",
                  color: "#F8F5F0",
                  borderRadius: "12px",
                }}
                className="px-4 py-2 text-sm font-medium transition-colors hover:bg-[#D4792A]"
              >
                Get started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
