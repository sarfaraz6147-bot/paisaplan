"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTransactions } from "@/context/transactions-context";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  Award,
  PiggyBank,
} from "lucide-react";
import { cn } from "@/lib/utils";

const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "#8b5cf6",
  "#06b6d4",
  "#84cc16",
  "#f97316",
  "#ec4899",
];

export default function AnalyticsPage() {
  const { transactions, loading } = useTransactions();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="skeleton h-8 w-36 rounded-lg" />
          <div className="skeleton h-4 w-56 rounded-lg" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-20 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-24 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="skeleton h-80 rounded-2xl" />
          <div className="skeleton h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const savings = income - expenses;
  const savingsRate = income > 0 ? (savings / income) * 100 : 0;

  const categoryMap: Record<string, number> = {};
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
    });

  const categoryData = Object.entries(categoryMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const highestCategory = categoryData[0] || null;

  const expenseDays = new Set(
    transactions.filter((t) => t.type === "expense").map((t) => t.date)
  ).size;
  const dailyAverage = expenseDays > 0 ? expenses / expenseDays : 0;
  const weeklyEstimate = dailyAverage * 7;

  const comparisonData = [
    { name: "Income", amount: income },
    { name: "Expenses", amount: expenses },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Insights into your spending patterns
        </p>
      </div>

      {/* Compact metric strips */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="hover-lift animate-fade-up shadow-sm">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <PiggyBank className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Savings Rate</p>
              <p
                className={cn(
                  "font-display text-lg font-bold tabular-nums",
                  savingsRate >= 0
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                )}
              >
                {savingsRate.toFixed(1)}%
              </p>
            </div>
          </CardContent>
        </Card>

        <Card
          className="hover-lift animate-fade-up shadow-sm"
          style={{ animationDelay: "60ms" }}
        >
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950">
              <Calendar className="h-4 w-4 text-blue-600" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Daily Average</p>
              <p className="font-display text-lg font-bold tabular-nums">
                Rs. {Math.round(dailyAverage).toLocaleString()}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card
          className="hover-lift animate-fade-up shadow-sm"
          style={{ animationDelay: "120ms" }}
        >
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-950">
              <TrendingUp className="h-4 w-4 text-amber-600" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Weekly Estimate</p>
              <p className="font-display text-lg font-bold tabular-nums">
                Rs. {Math.round(weeklyEstimate).toLocaleString()}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card
          className="hover-lift animate-fade-up shadow-sm"
          style={{ animationDelay: "180ms" }}
        >
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--gold)]/15">
              <Award className="h-4 w-4 text-[var(--gold)]" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Top Category</p>
              <p className="truncate font-display text-lg font-bold">
                {highestCategory ? highestCategory.name : "—"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Income / Expense / Net */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card
          className="hover-lift animate-fade-up shadow-sm"
          style={{ animationDelay: "200ms" }}
        >
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
              Total Income
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              Rs. {income.toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card
          className="hover-lift animate-fade-up shadow-sm"
          style={{ animationDelay: "260ms" }}
        >
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
              <TrendingDown className="h-3.5 w-3.5 text-red-500" />
              Total Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-bold tabular-nums text-red-600 dark:text-red-400">
              Rs. {expenses.toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card
          className="hover-lift animate-fade-up shadow-sm"
          style={{ animationDelay: "320ms" }}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Net Savings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={cn(
                "font-display text-2xl font-bold tabular-nums",
                savings >= 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-red-600 dark:text-red-400"
              )}
            >
              Rs. {savings.toLocaleString()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card
          className="hover-lift animate-fade-up shadow-sm"
          style={{ animationDelay: "360ms" }}
        >
          <CardHeader>
            <CardTitle className="text-base">Spending by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {categoryData.length === 0 ? (
              <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
                No expense data yet
              </div>
            ) : (
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={95}
                      paddingAngle={3}
                      dataKey="value"
                      nameKey="name"
                      animationDuration={700}
                      label={({ name, percent }) =>
                        `${name} ${((percent || 0) * 100).toFixed(0)}%`
                      }
                    >
                      {categoryData.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) =>
                        `Rs. ${Number(value).toLocaleString()}`
                      }
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card
          className="hover-lift animate-fade-up shadow-sm"
          style={{ animationDelay: "420ms" }}
        >
          <CardHeader>
            <CardTitle className="text-base">Income vs Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData} barCategoryGap="30%">
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(value) =>
                      `Rs. ${Number(value).toLocaleString()}`
                    }
                  />
                  <Legend />
                  <Bar
                    dataKey="amount"
                    radius={[6, 6, 0, 0]}
                    animationDuration={700}
                  >
                    {comparisonData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          entry.name === "Income"
                            ? "var(--chart-1)"
                            : "var(--chart-5)"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top categories ranked list */}
      {categoryData.length > 0 && (
        <Card
          className="hover-lift animate-fade-up shadow-sm"
          style={{ animationDelay: "480ms" }}
        >
          <CardHeader>
            <CardTitle className="text-base">Top Spending Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {categoryData.slice(0, 6).map((cat, index) => {
                const percentage =
                  expenses > 0 ? (cat.value / expenses) * 100 : 0;
                return (
                  <div key={cat.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">
                        <span className="mr-2 text-muted-foreground">
                          {index + 1}.
                        </span>
                        {cat.name}
                      </span>
                      <span className="tabular-nums text-muted-foreground">
                        Rs. {cat.value.toLocaleString()}
                        <span className="ml-1.5 text-xs">
                          ({percentage.toFixed(1)}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full transition-all duration-700 ease-out"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}