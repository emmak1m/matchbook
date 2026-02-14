import { Transaction } from "@/types";
import { formatCurrency } from "./utils";
import { getCategories } from "./mock-data";

export interface Insight {
  type: "info" | "warning" | "success" | "error";
  message: string;
}

export function generateInsights(transactions: Transaction[]): Insight[] {
  const insights: Insight[] = [];

  if (transactions.length === 0) {
    return [
      {
        type: "info",
        message: "No transactions found for the selected period.",
      },
    ];
  }

  const categories = getCategories();
  const totalSpend = transactions.reduce((sum, t) => sum + t.amount, 0);
  const missingReceipts = transactions.filter((t) => !t.hasReceipt && t.status !== "reconciled");
  const flagged = transactions.filter((t) => t.status === "flagged");
  const duplicates = new Set(transactions.filter((t) => t.duplicateGroupId).map((t) => t.duplicateGroupId)).size;
  const reconciled = transactions.filter((t) => t.status === "reconciled");
  const reconciliationRate = (reconciled.length / transactions.length) * 100;

  // Category analysis
  const categoryTotals: Record<string, { total: number; count: number }> = {};
  transactions.forEach((t) => {
    const catId = t.category || t.suggestedCategory || "uncategorized";
    if (!categoryTotals[catId]) {
      categoryTotals[catId] = { total: 0, count: 0 };
    }
    categoryTotals[catId].total += t.amount;
    categoryTotals[catId].count += 1;
  });

  const topCategory = Object.entries(categoryTotals).sort(
    (a, b) => b[1].total - a[1].total
  )[0];

  if (topCategory) {
    const catName = categories.find((c) => c.id === topCategory[0])?.name || topCategory[0];
    insights.push({
      type: "info",
      message: `${catName} is your largest category this period (${formatCurrency(topCategory[1].total)} across ${topCategory[1].count} transactions).`,
    });
  }

  // Missing receipts
  if (missingReceipts.length > 0) {
    const missingTotal = missingReceipts.reduce((sum, t) => sum + t.amount, 0);
    insights.push({
      type: "warning",
      message: `${missingReceipts.length} transaction${missingReceipts.length > 1 ? "s are" : " is"} missing receipts, totaling ${formatCurrency(missingTotal)}.`,
    });
  }

  // Low confidence analysis
  const lowConfidence = transactions.filter((t) => t.confidence < 70);
  if (lowConfidence.length > 0) {
    const lowConfidenceCategories: Record<string, number> = {};
    lowConfidence.forEach((t) => {
      const catId = t.suggestedCategory;
      lowConfidenceCategories[catId] = (lowConfidenceCategories[catId] || 0) + 1;
    });
    const mostCommonLowConfidence = Object.entries(lowConfidenceCategories).sort(
      (a, b) => b[1] - a[1]
    )[0];
    if (mostCommonLowConfidence) {
      const catName = categories.find((c) => c.id === mostCommonLowConfidence[0])?.name || mostCommonLowConfidence[0];
      insights.push({
        type: "warning",
        message: `Low-confidence suggestions are most common in ${catName} (${mostCommonLowConfidence[1]} transaction${mostCommonLowConfidence[1] > 1 ? "s" : ""}).`,
      });
    }
  }

  // Duplicates
  if (duplicates > 0) {
    insights.push({
      type: "warning",
      message: `${duplicates} duplicate group${duplicates > 1 ? "s were" : " was"} detected — review recommended.`,
    });
  }

  // Reconciliation rate
  if (reconciliationRate >= 90) {
    insights.push({
      type: "success",
      message: `Excellent reconciliation rate: ${reconciliationRate.toFixed(1)}% of transactions are reconciled.`,
    });
  } else if (reconciliationRate < 50) {
    insights.push({
      type: "error",
      message: `Low reconciliation rate: ${reconciliationRate.toFixed(1)}%. Consider reviewing pending transactions.`,
    });
  }

  // Flagged items
  if (flagged.length > 0) {
    insights.push({
      type: "warning",
      message: `${flagged.length} transaction${flagged.length > 1 ? "s are" : " is"} flagged and require attention.`,
    });
  }

  // Spending trend
  const dailySpend: Record<string, number> = {};
  transactions.forEach((t) => {
    const date = new Date(t.date).toISOString().split("T")[0];
    dailySpend[date] = (dailySpend[date] || 0) + t.amount;
  });
  const dailyValues = Object.values(dailySpend);
  if (dailyValues.length > 1) {
    const avgDaily = dailyValues.reduce((a, b) => a + b, 0) / dailyValues.length;
    const maxDaily = Math.max(...dailyValues);
    if (maxDaily > avgDaily * 1.5) {
      insights.push({
        type: "info",
        message: `Spending peaked at ${formatCurrency(maxDaily)} on a single day — ${((maxDaily / avgDaily - 1) * 100).toFixed(0)}% above average.`,
      });
    }
  }

  return insights.slice(0, 6); // Limit to 6 insights
}
