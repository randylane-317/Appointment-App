export const dynamic = "force-dynamic";

import { Suspense } from "react";
import { Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { BusinessCard, BusinessCardSkeleton } from "@/components/client/business-card";
import { SearchFilters } from "@/components/client/search-filters";
import type { Business } from "@/types";

interface SearchPageProps {
  searchParams: {
    q?: string;
    category?: string;
    city?: string;
    min_rating?: string;
  };
}

async function SearchResults({ searchParams }: SearchPageProps) {
  const supabase = await createClient();
  let query = supabase.from("businesses").select("*").eq("is_active", true);

  if (searchParams.q) {
    query = query.or(
      `name.ilike.%${searchParams.q}%,city.ilike.%${searchParams.q}%,description.ilike.%${searchParams.q}%`
    );
  }
  if (searchParams.category) query = query.eq("category", searchParams.category);
  if (searchParams.city) query = query.ilike("city", `%${searchParams.city}%`);
  if (searchParams.min_rating) query = query.gte("average_rating", parseFloat(searchParams.min_rating));

  const { data: businesses } = await query
    .order("total_reviews", { ascending: false })
    .limit(24);

  if (!businesses?.length) {
    return (
      <div className="py-20 text-center">
        <Search className="size-10 mx-auto mb-4 text-[#d4c8ba]" />
        <h3
          className="text-2xl font-semibold text-[#1C1410]"
          style={{ fontFamily: "var(--font-cormorant, 'Cormorant Garamond'), Georgia, serif" }}
        >
          No results found
        </h3>
        <p
          className="mt-2 text-sm text-[#9a8a7a]"
          style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
        >
          Try adjusting your search or browse all businesses.
        </p>
      </div>
    );
  }

  return (
    <>
      <p
        className="mb-5 text-sm text-[#9a8a7a]"
        style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
      >
        {businesses.length} result{businesses.length !== 1 ? "s" : ""}
      </p>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {businesses.map((b) => (
          <BusinessCard key={b.id} business={b as Business} />
        ))}
      </div>
    </>
  );
}

export default function SearchPage({ searchParams }: SearchPageProps) {
  const rawTitle = searchParams.q
    ? `Results for "${searchParams.q}"`
    : searchParams.category
    ? searchParams.category.replace("_", " ")
    : "All businesses";

  return (
    <div className="page-container py-8">
      {/* Header */}
      <div className="mb-7">
        <p
          className="mb-1 text-xs font-bold uppercase tracking-widest text-[#D4792A]"
          style={{ fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" }}
        >
          {searchParams.category || "Discover"}
        </p>
        <h1
          className="text-4xl font-semibold text-[#1C1410]"
          style={{ fontFamily: "var(--font-cormorant, 'Cormorant Garamond'), Georgia, serif" }}
        >
          {rawTitle}
        </h1>
      </div>

      <SearchFilters searchParams={searchParams} />

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <BusinessCardSkeleton key={i} />
              ))}
            </div>
          }
        >
          <SearchResults searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
