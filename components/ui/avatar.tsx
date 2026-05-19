import * as React from "react";
import Image from "next/image";
import { cn, getInitials } from "@/lib/utils";

export interface AvatarProps {
  src?: string | null;
  name?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeClasses = {
  xs: "size-6 text-xs",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-12 text-base",
  xl: "size-16 text-lg",
};

const sizePixels = { xs: 24, sm: 32, md: 40, lg: 48, xl: 64 };

export function Avatar({ src, name = "", size = "md", className }: AvatarProps) {
  const initials = getInitials(name || "?");

  if (src) {
    return (
      <div className={cn("relative rounded-full overflow-hidden bg-gray-100 shrink-0", sizeClasses[size], className)}>
        <Image
          src={src}
          alt={name || "Avatar"}
          fill
          className="object-cover"
          sizes={`${sizePixels[size]}px`}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-brand-100 text-brand-700 font-semibold shrink-0",
        sizeClasses[size],
        className
      )}
    >
      {initials}
    </div>
  );
}
