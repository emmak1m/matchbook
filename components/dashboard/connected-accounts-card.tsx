"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AccountListItem } from "./account-list-item";
import type { ConnectedAccount } from "@/types";
import { cn } from "@/lib/utils";

export interface ConnectedAccountsCardProps {
  accounts: ConnectedAccount[];
  className?: string;
}

export function ConnectedAccountsCard({
  accounts,
  className,
}: ConnectedAccountsCardProps) {
  return (
    <Card
      className={cn(
        "rounded-xl border border-gray-200 bg-white shadow-sm",
        className
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
        <div>
          <h3 className="text-sm font-bold text-gray-900">
            Connected Accounts
          </h3>
          <p className="mt-0.5 text-sm text-gray-500">
            Your linked financial accounts
          </p>
        </div>
        <button
          type="button"
          className="text-xs font-medium text-gray-600 underline-offset-4 hover:text-gray-900 hover:underline focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 rounded"
        >
          Sync now
        </button>
      </CardHeader>
      <CardContent className="space-y-2">
        {accounts.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 py-8 text-center">
            <p className="text-sm font-medium text-gray-800">No accounts connected</p>
            <p className="mt-1 text-xs text-gray-500">
              Connect your first account to start reconciling.
            </p>
            <Link
              href="/settings"
              className="mt-4 inline-flex items-center justify-center rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
            >
              <Plus className="mr-2 h-4 w-4" />
              Connect new account
            </Link>
          </div>
        ) : (
          <>
            {accounts.map((account) => (
              <AccountListItem key={account.id} account={account} />
            ))}
            <Link
              href="/settings"
              className="flex w-full items-center justify-center rounded-lg border border-gray-200 bg-white py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
            >
              <Plus className="mr-2 h-4 w-4" />
              Connect new account
            </Link>
          </>
        )}
      </CardContent>
    </Card>
  );
}
