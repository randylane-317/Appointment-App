"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Scissors,
  Users,
  Calendar,
  Settings,
  LogOut,
  Scissors as Logo,
  ChevronLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Overview", exact: true },
  { href: "/dashboard/services", icon: Scissors, label: "Services" },
  { href: "/dashboard/staff", icon: Users, label: "Staff" },
  { href: "/dashboard/calendar", icon: Calendar, label: "Calendar" },
  { href: "/dashboard/settings", icon: Settings, label: "Settings" },
];

interface DashboardSidebarProps {
  user: { full_name?: string | null; avatar_url?: string | null };
  business: { id: string; name: string; logo_url?: string | null } | null;
}

export function DashboardSidebar({ user, business }: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out");
    router.push("/");
  };

  return (
    <aside className="hidden md:flex w-60 flex-col border-r border-gray-100 bg-white py-5">
      {/* Logo */}
      <div className="px-4 mb-6">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-xl bg-brand-600">
            <Logo className="size-4 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900">Appointly</span>
        </Link>
      </div>

      {/* Business indicator */}
      {business && (
        <div className="mx-3 mb-4 rounded-xl bg-brand-50 p-3">
          <p className="text-xs font-medium text-brand-600 mb-0.5">Managing</p>
          <p className="text-sm font-semibold text-gray-900 truncate">{business.name}</p>
          <Link href={`/business/${business.id}`} className="text-xs text-gray-500 hover:text-brand-600 transition-colors">
            View public page →
          </Link>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map(({ href, icon: Icon, label, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-brand-50 text-brand-700"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              )}
            >
              <Icon className={cn("size-4.5", active && "text-brand-600")} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 pt-4 border-t border-gray-100 mt-4 space-y-1">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
        >
          <ChevronLeft className="size-4" />
          Back to site
        </Link>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="size-4" />
          Sign out
        </button>
      </div>

      {/* User */}
      <div className="px-4 pt-3 mt-2 border-t border-gray-100 flex items-center gap-3">
        <Avatar src={user.avatar_url} name={user.full_name || ""} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-gray-900 truncate">{user.full_name}</p>
          <p className="text-xs text-gray-400">Business owner</p>
        </div>
      </div>
    </aside>
  );
}
