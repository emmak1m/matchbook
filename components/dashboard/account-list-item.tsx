"use client";

import Link from "next/link";
import { Building2, CreditCard, Wallet } from "lucide-react";
import { StatusTag } from "./status-tag";
import { formatRelativeTime } from "@/lib/utils";
import type { ConnectedAccount } from "@/types";
import { cn } from "@/lib/utils";

const typeIcons = {
  bank: Building2,
  credit_card: CreditCard,
  payment_processor: Wallet,
};

const typeLabels: Record<ConnectedAccount["type"], string> = {
  bank: "Bank account",
  credit_card: "Credit card",
  payment_processor: "Payment processor",
};

export interface AccountListItemProps {
  account: ConnectedAccount;
  className?: string;
}

export function AccountListItem({ account, className }: AccountListItemProps) {
  const Icon = typeIcons[account.type];
  const syncStatus =
    account.lastSync &&
    (Date.now() - new Date(account.lastSync).getTime() < 24 * 60 * 60 * 1000
      ? "Synced"
      : "Sync needed");

  return (
    <div
      className={cn(
        "rounded-lg border border-gray-200 bg-white p-3 transition-colors hover:bg-gray-50",
        className
      )}
    >
      {/* Row 1: icon + title */}
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-gray-100 text-gray-600">
          <Icon className="h-4 w-4" />
        </div>
        <p className="min-w-0 truncate text-sm font-medium text-gray-900">{account.name}</p>
      </div>
      {/* Row 2: type, last sync, sync status */}
      <div className="mt-1.5 text-xs text-gray-500">
        {typeLabels[account.type]}
        {account.lastSync && (
          <>
            {" · "}Last sync {formatRelativeTime(account.lastSync)}
            {" · "}{syncStatus}
          </>
        )}
      </div>
      {/* Row 3: Active tag + Manage side by side */}
      <div className="mt-2 flex items-center justify-between gap-2">
        <StatusTag status={account.isActive ? "active" : "inactive"} />
        <Link
          href="/settings"
          className="text-xs font-medium text-gray-900 underline-offset-4 hover:underline focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 rounded"
        >
          Manage
        </Link>
      </div>
    </div>
  );
}
