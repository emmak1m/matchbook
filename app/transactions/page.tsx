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
import { Search, Filter, CheckCircle2, Edit, Save } from "lucide-react";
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
  const [isEditing, setIsEditing] = useState(false);
  const [editVendor, setEditVendor] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [editStatus, setEditStatus] = useState<"review" | "flagged">("review");
  const { addToast } = useToast();
  const categories = getCategories();

  useEffect(() => {
    initializeData();
    const txn = getTransactions().map(applyRulesToTransaction);
    setTransactions(txn);
  }, []);

  useEffect(() => {
    if (!isDrawerOpen) setIsEditing(false);
  }, [isDrawerOpen]);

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
                {isEditing ? (
                  <>
                    <label className="text-sm font-medium text-gray-500">Vendor</label>
                    <Input
                      value={editVendor}
                      onChange={(e) => setEditVendor(e.target.value)}
                      className="mt-1 text-gray-500"
                    />
                    <label className="text-sm font-medium text-gray-500 mt-3 block">Amount</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      className="mt-1 text-gray-500"
                    />
                    <label className="text-sm font-medium text-gray-500 mt-3 block">Date</label>
                    <Input
                      type="date"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      className="mt-1 text-gray-500"
                    />
                    <label className="text-sm font-medium text-gray-500 mt-3 block">Status</label>
                    <Select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as "review" | "flagged")}
                      className="mt-1 text-gray-500"
                    >
                      <option value="review">Review</option>
                      <option value="flagged">Flagged</option>
                    </Select>
                  </>
                ) : (
                  <>
                    <h3 className="text-lg font-semibold text-gray-500">{selectedTransaction.vendor}</h3>
                    <p className="text-2xl font-bold mt-2 text-gray-400">{formatCurrency(selectedTransaction.amount)}</p>
                    <p className="text-sm text-gray-300 mt-1">{formatDate(selectedTransaction.date)}</p>
                  </>
                )}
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

              <div>
                <label className="text-sm font-medium">Notes</label>
                {isEditing ? (
                  <Input
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Add notes..."
                    className="mt-1 text-gray-500"
                  />
                ) : (
                  <p className="text-sm text-muted-foreground mt-1">{selectedTransaction.notes || "—"}</p>
                )}
              </div>

              <div className="flex gap-2 pt-4 border-t">
                {isEditing ? (
                  <>
                    <Button
                      className="flex-1"
                      onClick={() => {
                        const amount = parseFloat(editAmount);
                        if (Number.isNaN(amount)) {
                          addToast({ title: "Invalid amount", type: "error" });
                          return;
                        }
                        const updated = transactions.map((t) =>
                          t.id === selectedTransaction.id
                            ? {
                                ...t,
                                vendor: editVendor,
                                amount,
                                date: new Date(editDate).toISOString().slice(0, 10),
                                notes: editNotes || undefined,
                                status: editStatus,
                              }
                            : t
                        );
                        setTransactions(updated);
                        saveTransactions(updated);
                        const next = updated.find((t) => t.id === selectedTransaction.id) ?? selectedTransaction;
                        setSelectedTransaction(next);
                        setIsEditing(false);
                        addToast({ title: "Changes saved", type: "success" });
                      }}
                    >
                      <Save className="mr-2 h-4 w-4" />
                      Save
                    </Button>
                    <Button variant="outline" className="flex-1" onClick={() => setIsEditing(false)}>
                      Cancel
                    </Button>
                  </>
                ) : (
                  <>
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
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setEditVendor(selectedTransaction.vendor);
                        setEditAmount(selectedTransaction.amount.toString());
                        setEditDate(selectedTransaction.date.slice(0, 10));
                        setEditNotes(selectedTransaction.notes ?? "");
                        setEditStatus(selectedTransaction.status === "reconciled" ? "review" : selectedTransaction.status);
                        setIsEditing(true);
                      }}
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}
