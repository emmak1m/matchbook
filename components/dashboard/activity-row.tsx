"use client";

import { StatusTag } from "./status-tag";
import { formatCurrency, formatDateShort } from "@/lib/utils";
import type { Transaction, TransactionStatus } from "@/types";
import { cn } from "@/lib/utils";

export interface ActivityRowProps {
  transaction: Transaction;
  showCategory?: boolean;
  className?: string;
}

export function ActivityRow({
  transaction,
  showCategory = true,
  className,
}: ActivityRowProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white px-4 py-3 transition-colors hover:bg-gray-50",
        className
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="font-medium text-gray-900 truncate">
          {transaction.vendor}
        </p>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-gray-600">
          <span>{formatDateShort(transaction.date)}</span>
          <span>·</span>
          <span>{formatCurrency(transaction.amount)}</span>
          {showCategory && transaction.category && (
            <>
              <span>·</span>
              <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600">
                {transaction.category}
              </span>
            </>
          )}
        </div>
      </div>
      <StatusTag status={transaction.status as TransactionStatus} className="shrink-0" />
    </div>
  );
}
