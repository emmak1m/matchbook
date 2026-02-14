"use client";

import { useEffect, useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select } from "@/components/ui/select";
import { getTransactions } from "@/lib/storage";
import { getCategories } from "@/lib/mock-data";
import { initializeData } from "@/lib/init-data";
import { formatCurrency } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { Download } from "lucide-react";

export default function ExportsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [reconciledOnly, setReconciledOnly] = useState(false);
  const [includeFlagged, setIncludeFlagged] = useState(true);
  const [format, setFormat] = useState("csv");
  const { addToast } = useToast();
  const categories = getCategories();

  useEffect(() => {
    initializeData();
    setTransactions(getTransactions());
    // Set default date range to last 30 days
    const to = new Date();
    const from = new Date();
    from.setDate(from.getDate() - 30);
    setDateTo(to.toISOString().split("T")[0]);
    setDateFrom(from.toISOString().split("T")[0]);
  }, []);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((txn) => {
      if (dateFrom && new Date(txn.date) < new Date(dateFrom)) return false;
      if (dateTo && new Date(txn.date) > new Date(dateTo)) return false;
      if (reconciledOnly && txn.status !== "reconciled") return false;
      if (!includeFlagged && txn.status === "flagged") return false;
      return true;
    });
  }, [transactions, dateFrom, dateTo, reconciledOnly, includeFlagged]);

  const summaryByCategory = useMemo(() => {
    const summary: Record<string, { count: number; total: number }> = {};
    filteredTransactions.forEach((txn) => {
      const catId = txn.category || txn.suggestedCategory || "uncategorized";
      if (!summary[catId]) {
        summary[catId] = { count: 0, total: 0 };
      }
      summary[catId].count += 1;
      summary[catId].total += txn.amount;
    });
    return summary;
  }, [filteredTransactions]);

  const handleExport = () => {
    if (format === "csv") {
      const headers = ["Date", "Vendor", "Amount", "Category", "Status", "Notes"];
      const rows = filteredTransactions.map((txn) => [
        txn.date,
        txn.vendor,
        txn.amount,
        txn.category || txn.suggestedCategory || "",
        txn.status,
        txn.notes || "",
      ]);

      const csvContent = [headers, ...rows]
        .map((row) => row.map((cell) => `"${cell}"`).join(","))
        .join("\n");

      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `matchbook-export-${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      addToast({ title: "Export completed", description: `${filteredTransactions.length} transactions exported`, type: "success" });
    } else if (format === "quickbooks") {
      // QuickBooks format placeholder
      addToast({ title: "QuickBooks export", description: "QuickBooks format export coming soon", type: "info" });
    } else if (format === "pdf") {
      // PDF format placeholder
      addToast({ title: "PDF export", description: "PDF format export coming soon", type: "info" });
    }
  };

  const totalAmount = filteredTransactions.reduce((sum, txn) => sum + txn.amount, 0);

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Exports</h1>
        <p className="mt-2 text-gray-600">Export your transaction data</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Export Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="text-sm font-medium mb-2 block">Date Range</label>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">From</label>
                    <Input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">To</label>
                    <Input
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Filters</label>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="reconciled"
                      checked={reconciledOnly}
                      onCheckedChange={(checked) => setReconciledOnly(checked as boolean)}
                    />
                    <label htmlFor="reconciled" className="text-sm">
                      Reconciled transactions only
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="flagged"
                      checked={includeFlagged}
                      onCheckedChange={(checked) => setIncludeFlagged(checked as boolean)}
                    />
                    <label htmlFor="flagged" className="text-sm">
                      Include flagged transactions
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Export Format</label>
                <Select value={format} onChange={(e) => setFormat(e.target.value)}>
                  <option value="csv">CSV</option>
                  <option value="quickbooks">QuickBooks</option>
                  <option value="pdf">PDF Summary</option>
                </Select>
              </div>

              <Button onClick={handleExport} className="w-full" size="lg">
                <Download className="mr-2 h-4 w-4" />
                Export {filteredTransactions.length} Transactions
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Export Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Total Transactions</p>
                  <p className="text-2xl font-bold">{filteredTransactions.length}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Amount</p>
                  <p className="text-2xl font-bold">{formatCurrency(totalAmount)}</p>
                </div>
                <div className="pt-4 border-t">
                  <p className="text-sm font-medium mb-3">Summary by Category</p>
                  <div className="space-y-2">
                    {Object.entries(summaryByCategory).map(([catId, data]) => {
                      const cat = categories.find((c) => c.id === catId);
                      return (
                        <div key={catId} className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{cat?.name || "Uncategorized"}</span>
                          <span className="font-medium">
                            {data.count} • {formatCurrency(data.total)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
