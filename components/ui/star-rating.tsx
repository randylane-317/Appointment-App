"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRating({
  rating,
  max = 5,
  size = "sm",
  interactive = false,
  onChange,
}: {
  rating: number;
  max?: number;
  size?: "xs" | "sm" | "md";
  interactive?: boolean;
  onChange?: (rating: number) => void;
}) {
  const sizeClasses = { xs: "size-3", sm: "size-4", md: "size-5" };

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <button
          key={i}
          type={interactive ? "button" : undefined}
          onClick={interactive ? () => onChange?.(i + 1) : undefined}
          className={cn(
            "transition-colors",
            interactive && "hover:scale-110 cursor-pointer",
            !interactive && "cursor-default"
          )}
        >
          <Star
            className={cn(
              sizeClasses[size],
              i < Math.round(rating)
                ? "fill-yellow-400 text-yellow-400"
                : "fill-gray-200 text-gray-200"
            )}
          />
        </button>
      ))}
    </div>
  );
}

export function RatingSummary({
  rating,
  totalReviews,
}: {
  rating: number | null;
  totalReviews: number;
}) {
  if (!rating || totalReviews === 0) {
    return <span className="text-sm text-gray-400">No reviews yet</span>;
  }

  return (
    <div className="flex items-center gap-1.5">
      <StarRating rating={rating} size="xs" />
      <span className="text-sm font-medium text-gray-900">{rating.toFixed(1)}</span>
      <span className="text-sm text-gray-500">({totalReviews})</span>
    </div>
  );
}
