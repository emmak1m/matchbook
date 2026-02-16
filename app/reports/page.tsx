"use client";

import { useEffect, useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { getTransactions } from "@/lib/storage";
import { getCategories } from "@/lib/mock-data";
import { getAccounts } from "@/lib/storage";
import { initializeData } from "@/lib/init-data";
import { formatCurrency, formatDate } from "@/lib/utils";
import { generateInsights } from "@/lib/reportInsights";
import { Transaction } from "@/types";
import { Download, TrendingUp, AlertCircle, FileX, CheckCircle2, Copy, Info } from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff7300", "#00ff00", "#0088fe"];

export default function ReportsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedAccount, setSelectedAccount] = useState("all");
  const [reconciledOnly, setReconciledOnly] = useState(false);
  const [includeFlagged, setIncludeFlagged] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const categories = getCategories();
  const accounts = getAccounts();

  useEffect(() => {
    initializeData();
    const txn = getTransactions();
    setTransactions(txn);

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
      if (selectedAccount !== "all" && txn.accountId !== selectedAccount) return false;
      if (reconciledOnly && txn.status !== "reconciled") return false;
      if (!includeFlagged && txn.status === "flagged") return false;
      if (selectedCategory !== "all" && txn.category !== selectedCategory && txn.suggestedCategory !== selectedCategory) return false;
      return true;
    });
  }, [transactions, dateFrom, dateTo, selectedAccount, reconciledOnly, includeFlagged, selectedCategory]);

  const insights = useMemo(() => generateInsights(filteredTransactions), [filteredTransactions]);

  // KPI calculations
  const totalSpend = filteredTransactions.reduce((sum, t) => sum + t.amount, 0);
  const totalTransactions = filteredTransactions.length;
  const reconciled = filteredTransactions.filter((t) => t.status === "reconciled");
  const reconciliationRate = totalTransactions > 0 ? (reconciled.length / totalTransactions) * 100 : 0;
  const missingReceipts = filteredTransactions.filter((t) => !t.hasReceipt && t.status !== "reconciled").length;
  const flagged = filteredTransactions.filter((t) => t.status === "flagged").length;
  const duplicates = new Set(filteredTransactions.filter((t) => t.duplicateGroupId).map((t) => t.duplicateGroupId)).size;

  // Chart data
  const categoryData = useMemo(() => {
    const categoryTotals: Record<string, number> = {};
    filteredTransactions.forEach((t) => {
      const catId = t.category || t.suggestedCategory || "uncategorized";
      categoryTotals[catId] = (categoryTotals[catId] || 0) + t.amount;
    });
    return Object.entries(categoryTotals)
      .map(([id, total]) => ({
        name: categories.find((c) => c.id === id)?.name || id,
        value: total,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  }, [filteredTransactions, categories]);

  const dailySpendData = useMemo(() => {
    const daily: Record<string, number> = {};
    filteredTransactions.forEach((t) => {
      const date = new Date(t.date).toISOString().split("T")[0];
      daily[date] = (daily[date] || 0) + t.amount;
    });
    return Object.entries(daily)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, amount]) => ({
        date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        amount,
      }));
  }, [filteredTransactions]);

  const statusData = useMemo(() => {
    const statusCounts: Record<string, number> = {
      review: 0,
      reconciled: 0,
      flagged: 0,
    };
    filteredTransactions.forEach((t) => {
      statusCounts[t.status] = (statusCounts[t.status] || 0) + 1;
    });
    return Object.entries(statusCounts)
      .filter(([_, count]) => count > 0)
      .map(([status, count]) => ({
        name: status.charAt(0).toUpperCase() + status.slice(1),
        value: count,
      }));
  }, [filteredTransactions]);

  // Detailed breakdown table data
  const breakdownData = useMemo(() => {
    const breakdown: Record<string, { total: number; count: number; reconciled: number; missingReceipts: number; flagged: number }> = {};
    filteredTransactions.forEach((t) => {
      const catId = t.category || t.suggestedCategory || "uncategorized";
      if (!breakdown[catId]) {
        breakdown[catId] = { total: 0, count: 0, reconciled: 0, missingReceipts: 0, flagged: 0 };
      }
      breakdown[catId].total += t.amount;
      breakdown[catId].count += 1;
      if (t.status === "reconciled") breakdown[catId].reconciled += 1;
      if (!t.hasReceipt && t.status !== "reconciled") breakdown[catId].missingReceipts += 1;
      if (t.status === "flagged") breakdown[catId].flagged += 1;
    });
    return Object.entries(breakdown)
      .map(([catId, data]) => ({
        category: categories.find((c) => c.id === catId)?.name || catId,
        ...data,
        reconciledPercent: data.count > 0 ? (data.reconciled / data.count) * 100 : 0,
      }))
      .sort((a, b) => b.total - a.total);
  }, [filteredTransactions, categories]);

  const handleExport = () => {
    const csvRows: string[] = [];

    // Header
    csvRows.push("Matchbook Reconciliation Report");
    csvRows.push(`Generated: ${new Date().toISOString()}`);
    csvRows.push(`Date Range: ${dateFrom} to ${dateTo}`);
    csvRows.push(`Filters: Account=${selectedAccount}, Reconciled Only=${reconciledOnly}, Include Flagged=${includeFlagged}, Category=${selectedCategory}`);
    csvRows.push("");

    // Summary
    csvRows.push("Summary");
    csvRows.push(`Total Spend,${formatCurrency(totalSpend)}`);
    csvRows.push(`Total Transactions,${totalTransactions}`);
    csvRows.push(`Reconciliation Rate,${reconciliationRate.toFixed(1)}%`);
    csvRows.push(`Missing Receipts,${missingReceipts}`);
    csvRows.push(`Flagged,${flagged}`);
    csvRows.push(`Duplicates,${duplicates}`);
    csvRows.push("");

    // Breakdown
    csvRows.push("Breakdown by Category");
    csvRows.push("Category,Total Spend,Transaction Count,Reconciled %,Missing Receipts,Flagged");
    breakdownData.forEach((row) => {
      csvRows.push(
        `${row.category},${formatCurrency(row.total)},${row.count},${row.reconciledPercent.toFixed(1)}%,${row.missingReceipts},${row.flagged}`
      );
    });

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `matchbook-report-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Monthly Reconciliation Report</h1>
        <p className="mt-2 text-gray-600">Summary of spending, categorization, and reconciliation progress.</p>
        <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
          <span>
            {dateFrom && dateTo ? `${formatDate(dateFrom)} - ${formatDate(dateTo)}` : "Select date range"}
          </span>
          <span>•</span>
          <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">From</label>
              <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">To</label>
              <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Account</label>
              <Select value={selectedAccount} onChange={(e) => setSelectedAccount(e.target.value)}>
                <option value="all">All Accounts</option>
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Category</label>
              <Select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="flex flex-col justify-end gap-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="reconciled"
                  checked={reconciledOnly}
                  onCheckedChange={(checked) => setReconciledOnly(checked as boolean)}
                />
                <label htmlFor="reconciled" className="text-xs">
                  Reconciled only
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="flagged"
                  checked={includeFlagged}
                  onCheckedChange={(checked) => setIncludeFlagged(checked as boolean)}
                />
                <label htmlFor="flagged" className="text-xs">
                  Include flagged
                </label>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-6 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spend</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalSpend)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Transactions</CardTitle>
            <Copy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTransactions}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">% Reconciled</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reconciliationRate.toFixed(1)}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Missing Receipts</CardTitle>
            <FileX className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{missingReceipts}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Flagged</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{flagged}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Duplicates</CardTitle>
            <Copy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{duplicates}</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>Spend by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {categoryData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip formatter={(value: number | undefined) => formatCurrency(value ?? 0)} />
                  <Bar dataKey="value" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Daily Spend Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {dailySpendData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailySpendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value: number | undefined) => formatCurrency(value ?? 0)} />
                  <Line type="monotone" dataKey="amount" stroke="#82ca9d" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 mb-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Status Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            {statusData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Insights</CardTitle>
            <CardDescription>AI-powered analysis of your transaction data</CardDescription>
          </CardHeader>
          <CardContent>
            {insights.length === 0 ? (
              <p className="text-sm text-muted-foreground">No insights available</p>
            ) : (
              <div className="space-y-3">
                {insights.map((insight, idx) => {
                  const icons = {
                    info: Info,
                    warning: AlertCircle,
                    success: CheckCircle2,
                    error: AlertCircle,
                  };
                  const colors = {
                    info: "text-blue-600 bg-blue-50 border-blue-200",
                    warning: "text-yellow-600 bg-yellow-50 border-yellow-200",
                    success: "text-green-600 bg-green-50 border-green-200",
                    error: "text-red-600 bg-red-50 border-red-200",
                  };
                  const Icon = icons[insight.type];
                  return (
                    <div
                      key={idx}
                      className={`flex items-start gap-3 rounded-lg border p-3 ${colors[insight.type]}`}
                    >
                      <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
                      <p className="text-sm">{insight.message}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Detailed Breakdown Table */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Detailed Breakdown</CardTitle>
              <CardDescription>Spending and reconciliation by category</CardDescription>
            </div>
            <Button onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Export Report
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {breakdownData.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <p>No transactions found for the selected filters</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Category</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Total Spend</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Transactions</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Reconciled %</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Missing Receipts</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Flagged</th>
                  </tr>
                </thead>
                <tbody>
                  {breakdownData.map((row, idx) => (
                    <tr key={idx} className="border-b">
                      <td className="p-4 align-middle font-medium">{row.category}</td>
                      <td className="p-4 align-middle">{formatCurrency(row.total)}</td>
                      <td className="p-4 align-middle">{row.count}</td>
                      <td className="p-4 align-middle">
                        <Badge variant={row.reconciledPercent >= 90 ? "success" : row.reconciledPercent >= 50 ? "secondary" : "warning"}>
                          {row.reconciledPercent.toFixed(1)}%
                        </Badge>
                      </td>
                      <td className="p-4 align-middle">{row.missingReceipts}</td>
                      <td className="p-4 align-middle">{row.flagged}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
