"use client";

import { cn } from "@/lib/utils";
import type { TransactionStatus } from "@/types";

/** Status tags: reconciled = green, flagged = red, review = neutral gray, active = green. Kept as primary visual accents. */
const variantMap: Record<
  TransactionStatus | "active" | "inactive",
  string
> = {
  reconciled: "bg-green-500 text-white border-transparent",
  flagged: "bg-red-500 text-white border-transparent",
  review: "bg-gray-500 text-white border-transparent",
  active: "bg-green-500 text-white border-transparent",
  inactive: "bg-gray-400 text-white border-transparent",
};

export interface StatusTagProps {
  status: TransactionStatus | "active" | "inactive";
  label?: string;
  className?: string;
}

export function StatusTag({ status, label, className }: StatusTagProps) {
  const displayLabel = label ?? (status === "inactive" ? "Inactive" : status.charAt(0).toUpperCase() + status.slice(1));
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        variantMap[status] ?? "bg-gray-500 text-white",
        className
      )}
    >
      {displayLabel}
    </span>
  );
}
