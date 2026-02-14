"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, TrendingUp, AlertCircle, FileX, Copy, ClipboardList } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getTransactions, getReceipts } from "@/lib/storage";
import { getAccounts } from "@/lib/storage";
import { initializeData } from "@/lib/init-data";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Transaction, ConnectedAccount } from "@/types";

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [receipts, setReceipts] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);

  useEffect(() => {
    initializeData();
    setTransactions(getTransactions());
    setReceipts(getReceipts());
    setAccounts(getAccounts());
  }, []);

  const itemsToReview = transactions.filter((t) => t.status === "review").length;
  const missingReceipts = transactions.filter((t) => !t.hasReceipt && t.status !== "reconciled").length;
  const duplicates = new Set(transactions.filter((t) => t.duplicateGroupId).map((t) => t.duplicateGroupId)).size;
  const flagged = transactions.filter((t) => t.status === "flagged").length;

  const recentActivity = transactions
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">Overview of your expense reconciliation</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Items to Review</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{itemsToReview}</div>
            <p className="text-xs text-muted-foreground">Requires attention</p>
            {itemsToReview > 0 && (
              <Link href="/review-queue?tab=ai-suggestions">
                <Button variant="link" className="p-0 h-auto mt-2">
                  Review now <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Missing Receipts</CardTitle>
            <FileX className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{missingReceipts}</div>
            <p className="text-xs text-muted-foreground">Need attachment</p>
            {missingReceipts > 0 && (
              <Link href="/review-queue?tab=missing-receipts">
                <Button variant="link" className="p-0 h-auto mt-2">
                  View all <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Duplicates</CardTitle>
            <Copy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{duplicates}</div>
            <p className="text-xs text-muted-foreground">Potential duplicates</p>
            {duplicates > 0 && (
              <Link href="/review-queue?tab=duplicates">
                <Button variant="link" className="p-0 h-auto mt-2">
                  Review <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Flagged</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{flagged}</div>
            <p className="text-xs text-muted-foreground">Requires review</p>
            {flagged > 0 && (
              <Link href="/review-queue?tab=flagged">
                <Button variant="link" className="p-0 h-auto mt-2">
                  View <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Connected Accounts */}
        <Card>
          <CardHeader>
            <CardTitle>Connected Accounts</CardTitle>
            <CardDescription>Your linked financial accounts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {accounts.map((account) => (
                <div
                  key={account.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                      <span className="text-sm font-semibold">
                        {account.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">{account.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {account.type.replace("_", " ")}
                        {account.lastSync && ` • Last sync: ${formatDate(account.lastSync)}`}
                      </p>
                    </div>
                  </div>
                  <Badge variant={account.isActive ? "success" : "secondary"}>
                    {account.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest transaction updates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No recent activity
                </p>
              ) : (
                recentActivity.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="flex-1">
                      <p className="font-medium">{transaction.vendor}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(transaction.date)} • {formatCurrency(transaction.amount)}
                      </p>
                    </div>
                    <Badge
                      variant={
                        transaction.status === "reconciled"
                          ? "success"
                          : transaction.status === "flagged"
                          ? "destructive"
                          : "secondary"
                      }
                    >
                      {transaction.status}
                    </Badge>
                  </div>
                ))
              )}
            </div>
            <Link href="/transactions">
              <Button variant="outline" className="w-full mt-4">
                View all transactions
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
