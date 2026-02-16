"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusTag } from "./status-tag";
import { formatCurrency, formatDateShort } from "@/lib/utils";
import type { Transaction, TransactionStatus } from "@/types";
import { cn } from "@/lib/utils";

export interface TransactionsTableProps {
  transactions: Transaction[];
  maxRows?: number;
  className?: string;
}

export function TransactionsTable({
  transactions,
  maxRows = 7,
  className,
}: TransactionsTableProps) {
  const rows = transactions.slice(0, maxRows);

  return (
    <Card
      className={cn(
        "rounded-xl border border-gray-200 bg-white shadow-sm",
        className
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <Link
          href="/transactions"
          className="text-sm font-bold text-gray-900 hover:underline focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 rounded"
        >
          Recent Transactions
        </Link>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-gray-500">
                <th className="pb-3 font-medium">Vendor</th>
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium text-right">Amount</th>
                <th className="pb-3 font-medium">Category</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-500">
                    No transactions yet
                  </td>
                </tr>
              ) : (
                rows.map((txn) => (
                  <tr
                    key={txn.id}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50/50"
                  >
                    <td className="py-3">
                      <span className="font-medium text-gray-900">{txn.vendor}</span>
                    </td>
                    <td className="py-3 text-gray-500">
                      {formatDateShort(txn.date)}
                    </td>
                    <td className="py-3 text-right font-medium text-gray-800">
                      {formatCurrency(txn.amount)}
                    </td>
                    <td className="py-3 text-gray-500">
                      {txn.category ?? txn.suggestedCategory ?? "—"}
                    </td>
                    <td className="py-3">
                      <StatusTag status={txn.status as TransactionStatus} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Link href="/transactions" className="mt-4 block">
          <Button
            variant="outline"
            className="w-full border-gray-200 bg-white text-gray-800 hover:bg-gray-50"
          >
            View all transactions
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
