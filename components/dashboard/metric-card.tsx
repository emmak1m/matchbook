"use client";

import Link from "next/link";
import { type LucideIcon, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface MetricCardProps {
  title: string;
  value: number | string;
  helperText?: string;
  icon: LucideIcon;
  href?: string;
  ctaLabel?: string;
  tooltip?: string;
  className?: string;
}

export function MetricCard({
  title,
  value,
  helperText,
  icon: Icon,
  href,
  ctaLabel = "Review",
  tooltip,
  className,
}: MetricCardProps) {
  const cardContent = (
    <Card
      className={cn(
        "rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md focus-within:ring-2 focus-within:ring-gray-400 focus-within:ring-offset-2",
        href && "cursor-pointer",
        className
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <span className="text-sm font-medium text-gray-600">{title}</span>
        <span className="rounded-lg bg-gray-100 p-2 text-gray-600">
          <Icon className="h-4 w-4" />
        </span>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold text-gray-800">{value}</div>
        {helperText && (
          <p className="mt-1 text-xs text-gray-500">{helperText}</p>
        )}
        {href && (
          <span className="mt-2 inline-flex items-center text-sm font-medium text-gray-700 group-hover:text-gray-900">
            {ctaLabel} <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </span>
        )}
      </CardContent>
    </Card>
  );

  const wrapped = href ? (
    <Link href={href} className="block group outline-none">
      {cardContent}
    </Link>
  ) : (
    cardContent
  );

  if (tooltip) {
    return (
      <Tooltip content={tooltip} side="top" className="w-full">
        {wrapped}
      </Tooltip>
    );
  }

  return wrapped;
}
