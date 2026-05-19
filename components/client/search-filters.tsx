"use client";

import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { useCallback, useState, useTransition } from "react";
import { cn } from "@/lib/utils";

const categories = [
  { label: "All", value: "" },
  { label: "Salon", value: "salon" },
  { label: "Barbershop", value: "barbershop" },
  { label: "Tattoo", value: "tattoo" },
  { label: "Spa", value: "spa" },
  { label: "Nails", value: "nail_salon" },
];

const ratings = [
  { label: "Any rating", value: "" },
  { label: "4+ stars", value: "4" },
  { label: "4.5+ stars", value: "4.5" },
];

interface SearchFiltersProps {
  searchParams: {
    q?: string;
    category?: string;
    city?: string;
    min_rating?: string;
  };
}

const dmSans = { fontFamily: "var(--font-dm-sans, 'DM Sans'), sans-serif" } as const;

export function SearchFilters({ searchParams }: SearchFiltersProps) {
  const router = useRouter();
  const [query, setQuery] = useState(searchParams.q || "");
  const [isPending, startTransition] = useTransition();

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams();
      if (searchParams.q) params.set("q", searchParams.q);
      if (searchParams.category) params.set("category", searchParams.category);
      if (searchParams.city) params.set("city", searchParams.city);
      if (searchParams.min_rating) params.set("min_rating", searchParams.min_rating);
      if (value) params.set(key, value);
      else params.delete(key);
      startTransition(() => router.push(`/search?${params.toString()}`));
    },
    [router, searchParams]
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam("q", query);
  };

  const clearAll = () => {
    setQuery("");
    router.push("/search");
  };

  const hasFilters = searchParams.q || searchParams.category || searchParams.city || searchParams.min_rating;

  return (
    <div className="space-y-4" style={dmSans}>
      {/* Search bar */}
      <form onSubmit={handleSearch} className="relative">
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 size-4"
          style={{ color: "#b8a898" }}
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search businesses, cities, services…"
          className="w-full rounded-2xl bg-white px-4 pl-11 pr-24 py-3 text-sm text-[#1C1410] placeholder-[#b8a898] outline-none transition-all"
          style={{
            border: "1.5px solid rgba(28,20,16,0.1)",
            ...dmSans,
          }}
          onFocus={(e) => {
            e.target.style.borderColor = "#D4792A";
            e.target.style.boxShadow = "0 0 0 3px rgba(212,121,42,0.08)";
          }}
          onBlur={(e) => {
            e.target.style.borderColor = "rgba(28,20,16,0.1)";
            e.target.style.boxShadow = "none";
          }}
        />
        {query && (
          <button
            type="button"
            onClick={() => { setQuery(""); updateParam("q", ""); }}
            className="absolute right-16 top-1/2 -translate-y-1/2 text-[#b8a898] hover:text-[#5a4a3a]"
          >
            <X className="size-4" />
          </button>
        )}
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl px-3 py-1.5 text-xs font-semibold text-white transition-colors"
          style={{ background: "#1C1410", ...dmSans }}
        >
          Search
        </button>
      </form>

      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {categories.map((cat) => {
          const active = searchParams.category === cat.value || (!searchParams.category && cat.value === "");
          return (
            <button
              key={cat.value}
              onClick={() => updateParam("category", cat.value)}
              className="shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-all"
              style={{
                background: active ? "#1C1410" : "#fff",
                color: active ? "#F8F5F0" : "#5a4a3a",
                border: active ? "1.5px solid #1C1410" : "1.5px solid rgba(28,20,16,0.12)",
                ...dmSans,
              }}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Rating filter */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-sm text-[#9a8a7a]">Rating:</span>
        <div className="flex gap-2 flex-wrap">
          {ratings.map((r) => {
            const active = searchParams.min_rating === r.value || (!searchParams.min_rating && r.value === "");
            return (
              <button
                key={r.value}
                onClick={() => updateParam("min_rating", r.value)}
                className="rounded-full px-3 py-1 text-xs font-medium transition-all"
                style={{
                  background: active ? "rgba(212,121,42,0.1)" : "#fff",
                  color: active ? "#D4792A" : "#7a6a5a",
                  border: active ? "1.5px solid rgba(212,121,42,0.4)" : "1.5px solid rgba(28,20,16,0.1)",
                  ...dmSans,
                }}
              >
                {r.label}
              </button>
            );
          })}
        </div>
        {hasFilters && (
          <button
            onClick={clearAll}
            className="ml-auto text-xs text-[#9a8a7a] hover:text-[#5a4a3a] underline underline-offset-2 transition-colors"
            style={dmSans}
          >
            Clear all
          </button>
        )}
      </div>

      {isPending && (
        <p className="text-xs text-[#b8a898] animate-pulse" style={dmSans}>Searching…</p>
      )}
    </div>
  );
}
