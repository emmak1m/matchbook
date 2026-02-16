"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import type { Transaction } from "@/types";
import { cn } from "@/lib/utils";

export type ChartDateRange =
  | "7"
  | "30"
  | "90"
  | "month"
  | "year";

const RANGE_OPTIONS: { value: ChartDateRange; label: string }[] = [
  { value: "7", label: "Past 7 days" },
  { value: "30", label: "Past 30 days" },
  { value: "90", label: "Past 90 days" },
  { value: "month", label: "This month" },
  { value: "year", label: "This year" },
];

function getRangeSubtitle(range: ChartDateRange): string {
  switch (range) {
    case "7":
      return "Last 7 days";
    case "30":
      return "Last 30 days";
    case "90":
      return "Last 90 days";
    case "month":
      return "This month";
    case "year":
      return "This year";
    default:
      return "Last 7 days";
  }
}

function aggregateSpendingByDay(
  transactions: Transaction[],
  range: ChartDateRange
): { date: string; day: string; amount: number }[] {
  const now = new Date();
  let start = new Date(now);
  start.setHours(0, 0, 0, 0);

  if (range === "year") {
    const byMonth = new Map<string, number>();
    start.setMonth(0);
    start.setDate(1);
    for (const t of transactions) {
      const d = new Date(t.date);
      if (d < start || d > now) continue;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      byMonth.set(key, (byMonth.get(key) ?? 0) + t.amount);
    }
    const out: { date: string; day: string; amount: number }[] = [];
    for (let m = 0; m < 12; m++) {
      const d = new Date(now.getFullYear(), m, 1);
      if (d > now) break;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      out.push({
        date: key,
        day: d.toLocaleDateString("en-US", { month: "short" }),
        amount: byMonth.get(key) ?? 0,
      });
    }
    return out;
  }

  switch (range) {
    case "7":
      start.setDate(start.getDate() - 6);
      break;
    case "30":
      start.setDate(start.getDate() - 29);
      break;
    case "90":
      start.setDate(start.getDate() - 89);
      break;
    case "month":
      start.setDate(1);
      break;
  }

  const byDay = new Map<string, number>();
  for (const t of transactions) {
    const d = new Date(t.date);
    d.setHours(0, 0, 0, 0);
    if (d < start) continue;
    if (d > now) continue;
    const key = d.toISOString().slice(0, 10);
    byDay.set(key, (byDay.get(key) ?? 0) + t.amount);
  }

  const out: { date: string; day: string; amount: number }[] = [];
  const walk = new Date(start);
  while (walk <= now) {
    const key = walk.toISOString().slice(0, 10);
    out.push({
      date: key,
      day: walk.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      amount: byDay.get(key) ?? 0,
    });
    walk.setDate(walk.getDate() + 1);
  }
  return out;
}

export interface ChartCardProps {
  transactions: Transaction[];
  className?: string;
}

export function ChartCard({ transactions, className }: ChartCardProps) {
  const [range, setRange] = useState<ChartDateRange>("7");

  const chartData = useMemo(
    () => aggregateSpendingByDay(transactions, range),
    [transactions, range]
  );

  const total = useMemo(
    () => chartData.reduce((s, d) => s + d.amount, 0),
    [chartData]
  );

  return (
    <Card
      className={cn(
        "rounded-xl border border-gray-200 bg-white shadow-sm",
        className
      )}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
        <div>
          <Link
            href="/reports"
            className="text-sm font-bold text-gray-900 hover:underline focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 rounded"
          >
            Spending Overview
          </Link>
          <p className="mt-0.5 text-sm text-gray-500">
            {getRangeSubtitle(range)}
          </p>
        </div>
        <select
          value={range}
          onChange={(e) => setRange(e.target.value as ChartDateRange)}
          className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 focus:border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
          aria-label="Date range"
        >
          {RANGE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="mb-4 text-2xl font-semibold text-gray-800">
          {formatCurrency(total)}
        </div>
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 11, fill: "#6b7280" }}
                axisLine={{ stroke: "#e5e7eb" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#6b7280" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => (v >= 1000 ? `$${v / 1000}k` : `$${v}`)}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0].payload;
                  return (
                    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-md">
                      <p className="text-xs text-gray-500">{d.day}</p>
                      <p className="text-sm font-medium text-gray-900">
                        {formatCurrency(d.amount)}
                      </p>
                    </div>
                  );
                }}
              />
              <Bar
                dataKey="amount"
                fill="#9ca3af"
                radius={[4, 4, 0, 0]}
                name="Spending"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
