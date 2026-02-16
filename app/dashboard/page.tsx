"use client";

import { useEffect, useState } from "react";
import {
  ClipboardList,
  FileX,
  Copy,
  AlertCircle,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { MetricCard } from "@/components/dashboard/metric-card";
import { ChartCard } from "@/components/dashboard/chart-card";
import { TransactionsTable } from "@/components/dashboard/transactions-table";
import { ConnectedAccountsCard } from "@/components/dashboard/connected-accounts-card";
import { ProgressCard } from "@/components/dashboard/progress-card";
import { RecentActivityCard } from "@/components/dashboard/recent-activity-card";
import { getTransactions, getReceipts, getAccounts } from "@/lib/storage";
import { initializeData } from "@/lib/init-data";
import type { Transaction, ConnectedAccount } from "@/types";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [receipts, setReceipts] = useState<{ transactionId?: string }[]>([]);
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);

  useEffect(() => {
    initializeData();
    setTransactions(getTransactions());
    setReceipts(getReceipts());
    setAccounts(getAccounts());
    const t = setTimeout(() => setLoading(false), 400);
    return () => clearTimeout(t);
  }, []);

  const itemsToReview = transactions.filter((t) => t.status === "review").length;
  const missingReceipts = transactions.filter(
    (t) => !t.hasReceipt && t.status !== "reconciled"
  ).length;
  const duplicateGroups = new Set(
    transactions.filter((t) => t.duplicateGroupId).map((t) => t.duplicateGroupId)
  ).size;
  const flagged = transactions.filter((t) => t.status === "flagged").length;

  const now = new Date();
  const thisMonth = transactions.filter((t) => {
    const d = new Date(t.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const reconciledThisMonth = thisMonth.filter((t) => t.status === "reconciled").length;

  const recentTransactions = [...transactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const recentActivity = [...transactions].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <div className="mb-6">
          <Skeleton className="h-9 w-48 bg-gray-200" />
          <Skeleton className="mt-2 h-5 w-72 bg-gray-200" />
        </div>
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl bg-gray-200" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-80 rounded-xl bg-gray-200" />
            <Skeleton className="h-96 rounded-xl bg-gray-200" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 rounded-xl bg-gray-200" />
            <Skeleton className="h-48 rounded-xl bg-gray-200" />
            <Skeleton className="h-64 rounded-xl bg-gray-200" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 md:text-3xl">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Overview of your expense reconciliation and connected accounts.
        </p>
      </div>

      {/* Row 1 — Summary metric cards (middle + full width on small) */}
      <section className="mb-6" aria-labelledby="summary-heading">
        <h2 id="summary-heading" className="sr-only">
          Summary metrics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Items to Review"
            value={itemsToReview}
            helperText="Requires your attention"
            icon={ClipboardList}
            href="/review-queue?tab=ai-suggestions"
            ctaLabel="Review now"
            tooltip="Transactions pending categorization or approval."
          />
          <MetricCard
            title="Missing Receipts"
            value={missingReceipts}
            helperText="Need attachment"
            icon={FileX}
            href="/review-queue?tab=missing-receipts"
            ctaLabel="View all"
            tooltip="Transactions without an attached receipt for compliance."
          />
          <MetricCard
            title="Duplicates"
            value={duplicateGroups}
            helperText="Potential duplicate transactions"
            icon={Copy}
            href="/review-queue?tab=duplicates"
            ctaLabel="Review"
            tooltip="Groups of transactions that may be the same charge."
          />
          <MetricCard
            title="Flagged"
            value={flagged}
            helperText="Requires review"
            icon={AlertCircle}
            href="/review-queue?tab=flagged"
            ctaLabel="View"
            tooltip="Transactions flagged by rules or for manual review."
          />
        </div>
      </section>

      {/* 3-column layout: middle (primary) + right (supporting) */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Middle column — primary content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Row 2 — Spending Overview chart */}
          <ChartCard transactions={transactions} />

          {/* Row 3 — Recent Transactions table */}
          <TransactionsTable transactions={recentTransactions} maxRows={7} />
        </div>

        {/* Right column — supporting content */}
        <div className="space-y-6">
          <ConnectedAccountsCard accounts={accounts} />
          <ProgressCard
            reconciledCount={reconciledThisMonth}
            totalCount={thisMonth.length}
            itemsToReview={itemsToReview}
            missingReceipts={missingReceipts}
          />
          <RecentActivityCard activities={recentActivity} maxItems={5} />
        </div>
      </div>
    </div>
  );
}
