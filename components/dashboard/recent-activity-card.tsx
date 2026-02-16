"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { StatusTag } from "./status-tag";
import { formatCurrency, formatDateShort } from "@/lib/utils";
import type { Transaction, TransactionStatus } from "@/types";
import { cn } from "@/lib/utils";

export interface RecentActivityCardProps {
  activities: Transaction[];
  maxItems?: number;
  className?: string;
}

export function RecentActivityCard({
  activities,
  maxItems = 5,
  className,
}: RecentActivityCardProps) {
  const items = activities.slice(0, maxItems);

  return (
    <Card
      className={cn(
        "rounded-xl border border-gray-200 bg-white shadow-sm",
        className
      )}
    >
      <CardHeader className="pb-4">
        <h3 className="text-sm font-bold text-gray-900">
          Recent Activity
        </h3>
        <p className="mt-0.5 text-sm text-gray-500">
          Latest transaction updates
        </p>
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="space-y-3">
          {items.length === 0 ? (
            <li className="py-6 text-center text-sm text-gray-500">
              No recent activity
            </li>
          ) : (
            items.map((txn) => (
              <li
                key={txn.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 bg-gray-50/50 px-3 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-gray-800">
                    {txn.vendor}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatDateShort(txn.date)} · {formatCurrency(txn.amount)}
                  </p>
                </div>
                <StatusTag
                  status={txn.status as TransactionStatus}
                  className="shrink-0"
                />
              </li>
            ))
          )}
        </ul>
      </CardContent>
    </Card>
  );
}
