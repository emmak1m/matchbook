"use client";

import { useEffect, useState, useMemo } from "react";
import { TransactionTable, ConfidenceBadge } from "@/components/transactions/transaction-table";
import { Drawer, DrawerHeader, DrawerTitle, DrawerContent } from "@/components/ui/drawer";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getTransactions, saveTransactions, applyRulesToTransaction } from "@/lib/storage";
import { getCategories } from "@/lib/mock-data";
import { initializeData } from "@/lib/init-data";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { Transaction } from "@/types";
import { Search, Filter, CheckCircle2, Edit, Flag } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { addToast } = useToast();
  const categories = getCategories();

  useEffect(() => {
    initializeData();
    const txn = getTransactions().map(applyRulesToTransaction);
    setTransactions(txn);
  }, []);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((txn) => {
      if (searchQuery && !txn.vendor.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      if (statusFilter !== "all" && txn.status !== statusFilter) {
        return false;
      }
      if (categoryFilter !== "all" && txn.category !== categoryFilter && txn.suggestedCategory !== categoryFilter) {
        return false;
      }
      if (dateFrom && new Date(txn.date) < new Date(dateFrom)) {
        return false;
      }
      if (dateTo && new Date(txn.date) > new Date(dateTo)) {
        return false;
      }
      return true;
    });
  }, [transactions, searchQuery, statusFilter, categoryFilter, dateFrom, dateTo]);

  const columns: ColumnDef<Transaction>[] = [
    {
      accessorKey: "date",
      header: "Date",
      cell: ({ row }) => formatDate(row.original.date),
    },
    {
      accessorKey: "vendor",
      header: "Vendor",
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => formatCurrency(row.original.amount),
    },
    {
      accessorKey: "category",
      header: "Category",
      cell: ({ row }) => {
        const catId = row.original.category || row.original.suggestedCategory;
        const cat = categories.find((c) => c.id === catId);
        return cat ? <Badge variant="secondary">{cat.name}</Badge> : <span className="text-muted-foreground">—</span>;
      },
    },
    {
      accessorKey: "confidence",
      header: "Confidence",
      cell: ({ row }) => <ConfidenceBadge confidence={row.original.confidence} />,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status;
        const variants = {
          review: "secondary",
          reconciled: "success",
          flagged: "destructive",
        } as const;
        return <Badge variant={variants[status]}>{status}</Badge>;
      },
    },
  ];

  const handleCategoryChange = (txnId: string, category: string) => {
    const updated = transactions.map((t) => (t.id === txnId ? { ...t, category } : t));
    setTransactions(updated);
    saveTransactions(updated);
    if (selectedTransaction?.id === txnId) {
      setSelectedTransaction(updated.find((t) => t.id === txnId) || null);
    }
    addToast({ title: "Category updated", type: "success" });
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Transactions</h1>
        <p className="mt-2 text-gray-600">View and manage all transactions</p>
      </div>

      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Search vendors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All Status</option>
              <option value="review">Review</option>
              <option value="reconciled">Reconciled</option>
              <option value="flagged">Flagged</option>
            </Select>
            <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </Select>
            <div className="flex gap-2">
              <Input
                type="date"
                placeholder="From"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
              <Input
                type="date"
                placeholder="To"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mb-4 text-sm text-muted-foreground">
        Showing {filteredTransactions.length} of {transactions.length} transactions
      </div>

      <TransactionTable
        data={filteredTransactions}
        columns={columns}
        onRowClick={(txn) => {
          setSelectedTransaction(txn);
          setIsDrawerOpen(true);
        }}
      />

      {/* Details Drawer */}
      <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen} side="right">
        <DrawerHeader>
          <DrawerTitle>Transaction Details</DrawerTitle>
        </DrawerHeader>
        <DrawerContent>
          {selectedTransaction && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold">{selectedTransaction.vendor}</h3>
                <p className="text-2xl font-bold mt-2">{formatCurrency(selectedTransaction.amount)}</p>
                <p className="text-sm text-muted-foreground mt-1">{formatDate(selectedTransaction.date)}</p>
              </div>

              <div>
                <label className="text-sm font-medium">Category</label>
                <Select
                  value={selectedTransaction.category || ""}
                  onChange={(e) => handleCategoryChange(selectedTransaction.id, e.target.value)}
                  className="mt-1"
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </Select>
              </div>

              {selectedTransaction.notes && (
                <div>
                  <label className="text-sm font-medium">Notes</label>
                  <p className="text-sm text-muted-foreground mt-1">{selectedTransaction.notes}</p>
                </div>
              )}

              <div className="flex gap-2 pt-4 border-t">
                <Button
                  onClick={() => {
                    const updated = transactions.map((t) =>
                      t.id === selectedTransaction.id ? { ...t, status: "reconciled" as const } : t
                    );
                    setTransactions(updated);
                    saveTransactions(updated);
                    setIsDrawerOpen(false);
                    addToast({ title: "Transaction approved", type: "success" });
                  }}
                  className="flex-1"
                >
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Approve
                </Button>
                <Button variant="outline" className="flex-1">
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </Button>
                <Button variant="outline" size="icon">
                  <Flag className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}
