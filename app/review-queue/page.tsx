"use client";

import { useEffect, useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { TransactionTable, ConfidenceBadge } from "@/components/transactions/transaction-table";
import { Drawer, DrawerHeader, DrawerTitle, DrawerContent } from "@/components/ui/drawer";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { getTransactions, saveTransactions, applyRulesToTransaction } from "@/lib/storage";
import { getCategories } from "@/lib/mock-data";
import { initializeData } from "@/lib/init-data";
import { formatCurrency, formatDate, formatDateShort } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { Transaction } from "@/types";
import { CheckCircle2, X, FileText, Tag, User, Split, Edit, Save } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { SplitTransactionModal } from "@/components/modals/split-transaction-modal";
import { saveLearnedMapping } from "@/lib/storage";

function ReviewQueueContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "ai-suggestions";
  const [activeTab, setActiveTab] = useState(initialTab);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isBulkCategoryOpen, setIsBulkCategoryOpen] = useState(false);
  const [bulkCategory, setBulkCategory] = useState("");
  const [isSplitModalOpen, setIsSplitModalOpen] = useState(false);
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
    switch (activeTab) {
      case "ai-suggestions":
        return transactions.filter((t) => t.status === "review" && !t.category);
      case "missing-receipts":
        return transactions.filter((t) => !t.hasReceipt && t.status !== "reconciled");
      case "duplicates":
        return transactions.filter((t) => t.duplicateGroupId);
      case "flagged":
        return transactions.filter((t) => t.status === "flagged");
      default:
        return transactions;
    }
  }, [transactions, activeTab]);

  const columns: ColumnDef<Transaction>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={selectedRows.length === filteredTransactions.length && filteredTransactions.length > 0}
          onCheckedChange={(checked) => {
            if (checked) {
              setSelectedRows(filteredTransactions.map((t) => t.id));
            } else {
              setSelectedRows([]);
            }
          }}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={selectedRows.includes(row.original.id)}
          onCheckedChange={(checked) => {
            if (checked) {
              setSelectedRows([...selectedRows, row.original.id]);
            } else {
              setSelectedRows(selectedRows.filter((id) => id !== row.original.id));
            }
          }}
          onClick={(e) => e.stopPropagation()}
        />
      ),
    },
    {
      accessorKey: "date",
      header: "Date",
      cell: ({ row }) => formatDateShort(row.original.date),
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
      accessorKey: "suggestedCategory",
      header: "Suggested Category",
      cell: ({ row }) => {
        const cat = categories.find((c) => c.id === row.original.suggestedCategory);
        return cat ? (
          <Badge variant="secondary">{cat.name}</Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        );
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

  const handleApprove = (txn: Transaction) => {
    const updated = transactions.map((t) =>
      t.id === txn.id ? { ...t, status: "reconciled" as const, category: t.category || t.suggestedCategory } : t
    );
    setTransactions(updated);
    saveTransactions(updated);
    setIsDrawerOpen(false);
    addToast({ title: "Transaction approved", type: "success" });
  };

  const handleBulkApprove = () => {
    const updated = transactions.map((t) =>
      selectedRows.includes(t.id)
        ? { ...t, status: "reconciled" as const, category: t.category || t.suggestedCategory }
        : t
    );
    setTransactions(updated);
    saveTransactions(updated);
    setSelectedRows([]);
    addToast({ title: `${selectedRows.length} transactions approved`, type: "success" });
  };

  const handleBulkCategoryChange = () => {
    if (!bulkCategory) return;
    const updated = transactions.map((t) =>
      selectedRows.includes(t.id) ? { ...t, category: bulkCategory } : t
    );
    setTransactions(updated);
    saveTransactions(updated);
    setSelectedRows([]);
    setIsBulkCategoryOpen(false);
    setBulkCategory("");
    addToast({ title: `Category updated for ${selectedRows.length} transactions`, type: "success" });
  };

  const handleCategoryChange = (txnId: string, category: string) => {
    const txn = transactions.find((t) => t.id === txnId);
    if (txn) {
      // Learn from user's category change
      saveLearnedMapping(txn.vendor, category);
    }
    const updated = transactions.map((t) => (t.id === txnId ? { ...t, category } : t));
    setTransactions(updated);
    saveTransactions(updated);
    if (selectedTransaction?.id === txnId) {
      setSelectedTransaction(updated.find((t) => t.id === txnId) || null);
    }
    addToast({ title: "Category updated", description: "AI will remember this mapping", type: "success" });
  };

  const handleSplitSave = (splits: any[]) => {
    if (!selectedTransaction) return;
    // Mark transaction as split and create child transactions
    const updated = transactions.map((t) =>
      t.id === selectedTransaction.id ? { ...t, isSplit: true } : t
    );
    setTransactions(updated);
    saveTransactions(updated);
    addToast({ title: "Transaction split successfully", type: "success" });
    setIsDrawerOpen(false);
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Review Queue</h1>
        <p className="mt-2 text-gray-600">Review and reconcile transactions</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="ai-suggestions">AI Suggestions</TabsTrigger>
          <TabsTrigger value="missing-receipts">Missing Receipts</TabsTrigger>
          <TabsTrigger value="duplicates">Duplicates</TabsTrigger>
          <TabsTrigger value="flagged">Flagged</TabsTrigger>
        </TabsList>

        {selectedRows.length > 0 && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border bg-blue-50 p-4">
            <span className="text-sm font-medium">{selectedRows.length} selected</span>
            <div className="flex gap-2 ml-auto">
              <Button size="sm" onClick={handleBulkApprove}>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Approve
              </Button>
              <Button size="sm" variant="outline" onClick={() => setIsBulkCategoryOpen(true)}>
                <Tag className="mr-2 h-4 w-4" />
                Change Category
              </Button>
              <Button size="sm" variant="outline" onClick={() => setSelectedRows([])}>
                <X className="mr-2 h-4 w-4" />
                Clear
              </Button>
            </div>
          </div>
        )}

        <TabsContent value="ai-suggestions" className="mt-6">
          <TransactionTable
            data={filteredTransactions}
            columns={columns}
            onRowClick={(txn) => {
              setSelectedTransaction(txn);
              setIsDrawerOpen(true);
            }}
            selectedRows={selectedRows}
            onSelectionChange={setSelectedRows}
          />
        </TabsContent>

        <TabsContent value="missing-receipts" className="mt-6">
          <TransactionTable
            data={filteredTransactions}
            columns={columns}
            onRowClick={(txn) => {
              setSelectedTransaction(txn);
              setIsDrawerOpen(true);
            }}
            selectedRows={selectedRows}
            onSelectionChange={setSelectedRows}
          />
        </TabsContent>

        <TabsContent value="duplicates" className="mt-6">
          <TransactionTable
            data={filteredTransactions}
            columns={columns}
            onRowClick={(txn) => {
              setSelectedTransaction(txn);
              setIsDrawerOpen(true);
            }}
            selectedRows={selectedRows}
            onSelectionChange={setSelectedRows}
          />
        </TabsContent>

        <TabsContent value="flagged" className="mt-6">
          <TransactionTable
            data={filteredTransactions}
            columns={columns}
            onRowClick={(txn) => {
              setSelectedTransaction(txn);
              setIsDrawerOpen(true);
            }}
            selectedRows={selectedRows}
            onSelectionChange={setSelectedRows}
          />
        </TabsContent>
      </Tabs>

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

              <div>
                <h4 className="text-sm font-medium mb-2">AI Explanation</h4>
                <div className="rounded-lg bg-gray-50 p-4">
                  <ConfidenceBadge confidence={selectedTransaction.confidence} />
                  <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
                    {selectedTransaction.explanation.map((exp, i) => (
                      <li key={i}>• {exp}</li>
                    ))}
                  </ul>
                  {selectedTransaction.explanation.some((exp) => exp.includes("Learned rule")) && (
                    <div className="mt-3 rounded bg-green-100 border border-green-200 p-2 text-xs text-green-800">
                      ✓ Learned rule applied
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium mb-2">Receipt</h4>
                {selectedTransaction.hasReceipt ? (
                  <div className="rounded-lg border p-4 flex items-center gap-3">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <span className="text-sm">Receipt attached</span>
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed p-8 text-center">
                    <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground mb-3">No receipt attached</p>
                    <Button size="sm" variant="outline">
                      Upload Receipt
                    </Button>
                  </div>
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
                    <Button onClick={() => handleApprove(selectedTransaction)} className="flex-1">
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
                    <Button variant="outline" size="icon" onClick={() => setIsSplitModalOpen(true)}>
                      <Split className="h-4 w-4" />
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DrawerContent>
      </Drawer>

      {/* Bulk Category Change Dialog */}
      <Dialog open={isBulkCategoryOpen} onOpenChange={setIsBulkCategoryOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Category</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground mb-4">
              Update category for {selectedRows.length} selected transactions
            </p>
            <Select value={bulkCategory} onChange={(e) => setBulkCategory(e.target.value)}>
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBulkCategoryOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleBulkCategoryChange} disabled={!bulkCategory}>
              Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Split Transaction Modal */}
      <SplitTransactionModal
        transaction={selectedTransaction}
        open={isSplitModalOpen}
        onOpenChange={setIsSplitModalOpen}
        onSave={handleSplitSave}
        categories={categories}
      />
    </div>
  );
}

export default function ReviewQueuePage() {
  return (
    <Suspense fallback={<div className="p-8">Loading...</div>}>
      <ReviewQueueContent />
    </Suspense>
  );
}
