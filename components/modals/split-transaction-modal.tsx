"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/utils";
import { Transaction } from "@/types";
import { Plus, Trash2 } from "lucide-react";

interface SplitLineItem {
  id: string;
  amount: number;
  category: string;
  notes: string;
}

interface SplitTransactionModalProps {
  transaction: Transaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (splits: SplitLineItem[]) => void;
  categories: Array<{ id: string; name: string }>;
}

export function SplitTransactionModal({
  transaction,
  open,
  onOpenChange,
  onSave,
  categories,
}: SplitTransactionModalProps) {
  const [splits, setSplits] = useState<SplitLineItem[]>([
    { id: "1", amount: 0, category: "", notes: "" },
  ]);

  if (!transaction) return null;

  const totalAmount = transaction.amount;
  const allocatedAmount = splits.reduce((sum, split) => sum + split.amount, 0);
  const remainingAmount = totalAmount - allocatedAmount;

  const handleAddSplit = () => {
    setSplits([...splits, { id: Date.now().toString(), amount: 0, category: "", notes: "" }]);
  };

  const handleRemoveSplit = (id: string) => {
    if (splits.length > 1) {
      setSplits(splits.filter((s) => s.id !== id));
    }
  };

  const handleUpdateSplit = (id: string, field: keyof SplitLineItem, value: string | number) => {
    setSplits(
      splits.map((split) =>
        split.id === id ? { ...split, [field]: value } : split
      )
    );
  };

  const handleSave = () => {
    if (Math.abs(remainingAmount) > 0.01) {
      return; // Cannot save if amounts don't match
    }
    onSave(splits);
    onOpenChange(false);
    setSplits([{ id: "1", amount: 0, category: "", notes: "" }]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Split Transaction</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-sm text-muted-foreground">Original Transaction</p>
            <p className="text-lg font-semibold">{transaction.vendor}</p>
            <p className="text-2xl font-bold">{formatCurrency(totalAmount)}</p>
          </div>

          <div className="space-y-3">
            {splits.map((split, index) => (
              <div key={split.id} className="rounded-lg border p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Line Item {index + 1}</Label>
                  {splits.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveSplit(split.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  <div>
                    <Label>Amount</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={split.amount || ""}
                      onChange={(e) =>
                        handleUpdateSplit(split.id, "amount", parseFloat(e.target.value) || 0)
                      }
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <Label>Category</Label>
                    <Select
                      value={split.category}
                      onChange={(e) => handleUpdateSplit(split.id, "category", e.target.value)}
                    >
                      <option value="">Select category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>
                <div>
                  <Label>Notes</Label>
                  <Input
                    value={split.notes}
                    onChange={(e) => handleUpdateSplit(split.id, "notes", e.target.value)}
                    placeholder="Optional notes"
                  />
                </div>
              </div>
            ))}
          </div>

          <Button variant="outline" onClick={handleAddSplit} className="w-full">
            <Plus className="mr-2 h-4 w-4" />
            Add Line Item
          </Button>

          <div className="rounded-lg border-t pt-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Total Allocated</span>
              <span className="font-medium">{formatCurrency(allocatedAmount)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Remaining</span>
              <span
                className={`font-bold ${
                  Math.abs(remainingAmount) < 0.01
                    ? "text-green-600"
                    : remainingAmount > 0
                    ? "text-yellow-600"
                    : "text-red-600"
                }`}
              >
                {formatCurrency(remainingAmount)}
              </span>
            </div>
            {Math.abs(remainingAmount) > 0.01 && (
              <p className="text-xs text-red-600">
                Total must equal {formatCurrency(totalAmount)}
              </p>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={Math.abs(remainingAmount) > 0.01}>
            Save Split
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
