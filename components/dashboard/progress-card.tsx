"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface ProgressCardProps {
  reconciledCount: number;
  totalCount: number;
  itemsToReview: number;
  missingReceipts: number;
  className?: string;
}

export function ProgressCard({
  reconciledCount,
  totalCount,
  itemsToReview,
  missingReceipts,
  className,
}: ProgressCardProps) {
  const pct = totalCount > 0 ? Math.round((reconciledCount / totalCount) * 100) : 100;

  return (
    <Card
      className={cn(
        "rounded-xl border border-gray-200 bg-white shadow-sm",
        className
      )}
    >
      <CardHeader className="pb-2">
        <h3 className="text-sm font-bold text-gray-900">
          Reconciliation Progress
        </h3>
        <p className="text-sm text-gray-500">This month</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">
            {reconciledCount} reconciled / {totalCount} total
          </span>
          <span className="font-medium text-gray-800">{pct}%</span>
        </div>
        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-green-500 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="space-y-1.5 border-t border-gray-100 pt-3 text-xs text-gray-600">
          <p>Remaining: {itemsToReview} items to review</p>
          <p>{missingReceipts} missing receipts</p>
        </div>
      </CardContent>
    </Card>
  );
}
