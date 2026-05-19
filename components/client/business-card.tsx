import Link from "next/link";
import Image from "next/image";
import { MapPin, Scissors, Palette, Sparkles, Leaf, Gem, Star } from "lucide-react";
import { getCategoryLabel } from "@/lib/utils";
import type { Business } from "@/types";

const CATEGORY_ICON: Record<string, React.ReactNode> = {
  barbershop: <Scissors className="size-6 text-[#b8a898]" />,
  tattoo: <Palette className="size-6 text-[#b8a898]" />,
  salon: <Sparkles className="size-6 text-[#b8a898]" />,
  spa: <Leaf className="size-6 text-[#b8a898]" />,
  nail_salon: <Gem className="size-6 text-[#b8a898]" />,
};

export function BusinessCard({ business }: { business: Business }) {
  return (
    <Link href={`/business/${business.id}`} className="group block">
      <div
        className="overflow-hidden rounded-2xl bg-white transition-all duration-200 group-hover:-translate-y-0.5"
        style={{
          border: "1px solid rgba(28,20,16,0.08)",
          boxShadow: "0 2px 8px rgba(28,20,16,0.06)",
        }}
      >
        {/* Cover */}
        <div
          className="relative h-44 w-full overflow-hidden"
          style={{ background: "linear-gradient(135deg, #e8ddd3 0%, #d4c8ba 100%)" }}
        >
          {business.cover_image_url ? (
            <Image
              src={business.cover_image_url}
              alt={business.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              {CATEGORY_ICON[business.category] ?? <Scissors className="size-6 text-[#b8a898]" />}
            </div>
          )}

          {/* Category pill */}
          <div className="absolute bottom-3 left-3">
            <span
              className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium"
              style={{
                background: "rgba(248,245,240,0.92)",
                backdropFilter: "blur(8px)",
                color: "#5a4a3a",
                fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif",
                border: "1px solid rgba(28,20,16,0.06)",
              }}
            >
              {getCategoryLabel(business.category)}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-4">
          <h3
            className="font-semibold text-[#1C1410] line-clamp-1"
            style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
          >
            {business.name}
          </h3>

          {/* Rating */}
          {business.average_rating != null && (
            <div
              className="mt-1.5 flex items-center gap-1.5"
              style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
            >
              <Star className="size-3.5 fill-[#D4792A] text-[#D4792A]" />
              <span className="text-sm font-semibold text-[#1C1410]">
                {business.average_rating.toFixed(1)}
              </span>
              {business.total_reviews > 0 && (
                <span className="text-xs text-[#9a8a7a]">({business.total_reviews})</span>
              )}
            </div>
          )}

          {/* Location */}
          {business.city && (
            <div
              className="mt-2 flex items-center gap-1.5 text-sm text-[#9a8a7a]"
              style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
            >
              <MapPin className="size-3.5 shrink-0" />
              <span className="line-clamp-1">
                {business.city}{business.state ? `, ${business.state}` : ""}
              </span>
            </div>
          )}

          {business.description && (
            <p
              className="mt-2 text-xs text-[#b8a898] line-clamp-2 leading-relaxed"
              style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
            >
              {business.description}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}

export function BusinessCardSkeleton() {
  return (
    <div
      className="rounded-2xl bg-white overflow-hidden"
      style={{ border: "1px solid rgba(28,20,16,0.08)" }}
    >
      <div className="h-44 animate-pulse" style={{ background: "#ede8e0" }} />
      <div className="p-4 space-y-2.5">
        <div className="h-4 rounded-lg animate-pulse w-3/4" style={{ background: "#ede8e0" }} />
        <div className="h-3 rounded-lg animate-pulse w-1/3" style={{ background: "#ede8e0" }} />
        <div className="h-3 rounded-lg animate-pulse w-2/3" style={{ background: "#ede8e0" }} />
      </div>
    </div>
  );
}
