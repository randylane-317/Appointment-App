export const dynamic = "force-dynamic";

import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { BusinessCard, BusinessCardSkeleton } from "@/components/client/business-card";
import { Button } from "@/components/ui/button";
import { Suspense } from "react";
import type { Business } from "@/types";
import { HomeHero } from "@/components/client/home-hero";

const categories = [
  { label: "Salons", value: "salon" },
  { label: "Barbershops", value: "barbershop" },
  { label: "Tattoo", value: "tattoo" },
  { label: "Spa", value: "spa" },
  { label: "Nails", value: "nail_salon" },
];

async function FeaturedBusinesses() {
  const supabase = await createClient();
  const { data: businesses } = await supabase
    .from("businesses")
    .select("*")
    .eq("is_active", true)
    .order("total_reviews", { ascending: false })
    .limit(8);

  if (!businesses?.length) {
    return (
      <div className="text-center py-16 text-gray-400">
        <p className="text-lg font-medium">No businesses yet.</p>
        <p className="text-sm mt-1">Be the first to list yours!</p>
        <Button asChild className="mt-5">
          <Link href="/signup?role=business_owner">List your business</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {businesses.map((b) => (
        <BusinessCard key={b.id} business={b as Business} />
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FAF6F1]">
      <HomeHero />

      {/* Category pills */}
      <section className="bg-white border-b border-[#EDE8E2]">
        <div className="max-w-[1280px] mx-auto px-6 sm:px-8">
          <div className="flex gap-2 overflow-x-auto py-4 scrollbar-hide">
            {categories.map((cat) => (
              <Link
                key={cat.value}
                href={`/search?category=${cat.value}`}
                className="flex shrink-0 items-center gap-2 rounded-full border border-[#E5DED6] bg-white px-4 py-2 text-sm font-medium text-[#5a4a3a] transition-all hover:border-[#D4792A] hover:bg-[#FDF6EE] hover:text-[#D4792A]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured businesses */}
      <section className="max-w-[1280px] mx-auto px-6 sm:px-8 py-12">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p
              className="text-xs font-semibold uppercase tracking-widest text-[#D4792A] mb-1"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
            >
              Top rated
            </p>
            <h2
              className="text-4xl font-semibold text-[#1C1410] leading-tight"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Featured near you
            </h2>
          </div>
          <Link
            href="/search"
            className="text-sm font-medium text-[#D4792A] hover:underline underline-offset-4"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            See all →
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <BusinessCardSkeleton key={i} />
              ))}
            </div>
          }
        >
          <FeaturedBusinesses />
        </Suspense>
      </section>

      {/* CTA for business owners */}
      <section className="max-w-[1280px] mx-auto px-6 sm:px-8 pb-16">
        <div className="relative overflow-hidden rounded-3xl bg-[#1C1410] p-10 md:p-14">
          {/* decorative blob */}
          <div
            className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full opacity-20"
            style={{ background: "radial-gradient(circle, #D4792A 0%, transparent 70%)" }}
          />
          <div className="relative z-10 flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div>
              <p
                className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#D4792A]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                For business owners
              </p>
              <h2
                className="text-3xl font-semibold text-white md:text-4xl leading-snug"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                Grow your bookings<br className="hidden md:block" /> with Appointly
              </h2>
              <p
                className="mt-3 text-[#9a8a7a] max-w-md text-base"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                Join thousands of businesses accepting online bookings. Set up your profile in minutes.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row shrink-0">
              <Button asChild variant="outline" className="border-white/20 bg-white/5 text-white hover:bg-white/10">
                <Link href="/signup">Learn more</Link>
              </Button>
              <Button
                asChild
                className="text-white"
                style={{ background: "#D4792A" }}
              >
                <Link href="/signup?role=business_owner">List your business</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
