"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  PiggyBank,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { AddTransaction } from "@/components/transactions/add-transaction";
import { useTransactions } from "@/context/transactions-context";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const { transactions, loading } = useTransactions();

  // ─── Skeleton (shape-matched) ───
  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="skeleton h-8 w-44 rounded-lg" />
            <div className="skeleton h-4 w-64 rounded-lg" />
          </div>
          <div className="skeleton h-10 w-36 rounded-lg" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-28 rounded-2xl" />
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-5">
          <div className="skeleton h-64 rounded-2xl lg:col-span-2" />
          <div className="skeleton h-64 rounded-2xl lg:col-span-3" />
        </div>

        <div className="skeleton h-80 rounded-2xl" />
      </div>
    );
  }

  // ─── Calculations (unchanged) ───
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expenses;
  const savingsRate = income > 0 ? (balance / income) * 100 : 0;

  let healthScore = 50;
  if (savingsRate >= 30) healthScore += 30;
  else if (savingsRate >= 20) healthScore += 20;
  else if (savingsRate >= 10) healthScore += 10;
  else if (savingsRate > 0) healthScore += 5;
  else healthScore -= 10;

  if (income > 0) {
    const expenseRatio = (expenses / income) * 100;
    if (expenseRatio <= 50) healthScore += 20;
    else if (expenseRatio <= 70) healthScore += 10;
    else if (expenseRatio > 90) healthScore -= 15;
  }

  if (transactions.length >= 5) healthScore += 10;
  else if (transactions.length >= 1) healthScore += 5;

  healthScore = Math.max(0, Math.min(100, Math.round(healthScore)));

  function getHealthMeta(score: number) {
    if (score >= 80)
      return {
        label: "Excellent",
        color: "text-emerald-600 dark:text-emerald-400",
        ring: "stroke-emerald-500",
        track: "stroke-emerald-100 dark:stroke-emerald-950",
      };
    if (score >= 60)
      return {
        label: "Good",
        color: "text-primary",
        ring: "stroke-primary",
        track: "stroke-primary/15",
      };
    if (score >= 40)
      return {
        label: "Fair",
        color: "text-amber-600 dark:text-amber-400",
        ring: "stroke-amber-500",
        track: "stroke-amber-100 dark:stroke-amber-950",
      };
    return {
      label: "Needs Work",
      color: "text-red-600 dark:text-red-400",
      ring: "stroke-red-500",
      track: "stroke-red-100 dark:stroke-red-950",
    };
  }

  const health = getHealthMeta(healthScore);
  const circumference = 2 * Math.PI * 54; // r=54
  const strokeDashoffset = circumference - (healthScore / 100) * circumference;

  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  const expenseRatio = income > 0 ? Math.min((expenses / income) * 100, 100) : 0;

  return (
    <div className="space-y-8">
      {/* ── Header ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your financial overview at a glance
          </p>
        </div>
        <AddTransaction />
      </div>

      {/* ── Stat Cards (4) ── */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Balance */}
        <Card className="hover-lift animate-fade-up border-0 bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-lg dark:from-slate-800 dark:to-slate-900">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-300">
              Total Balance
            </CardTitle>
            <Wallet className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-bold tracking-tight tabular-nums">
              Rs. {balance.toLocaleString()}
            </div>
            <p className="mt-1 text-xs text-slate-400">Net this month</p>
          </CardContent>
        </Card>

        {/* Income */}
        <Card
          className="hover-lift animate-fade-up shadow-sm"
          style={{ animationDelay: "60ms" }}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Income
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950">
              <ArrowUpRight className="h-4 w-4 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-bold tracking-tight tabular-nums text-emerald-600 dark:text-emerald-400">
              Rs. {income.toLocaleString()}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        {/* Expenses */}
        <Card
          className="hover-lift animate-fade-up shadow-sm"
          style={{ animationDelay: "120ms" }}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Expenses
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 dark:bg-red-950">
              <ArrowDownRight className="h-4 w-4 text-red-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-bold tracking-tight tabular-nums text-red-600 dark:text-red-400">
              Rs. {expenses.toLocaleString()}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        {/* Savings Rate */}
        <Card
          className="hover-lift animate-fade-up shadow-sm"
          style={{ animationDelay: "180ms" }}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Savings Rate
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
              <PiggyBank className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-bold tracking-tight tabular-nums">
              {savingsRate.toFixed(1)}%
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Rs. {balance.toLocaleString()} saved
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ── Health Score + Month Overview ── */}
      <div className="grid gap-4 lg:grid-cols-5">
        {/* Financial Health — visual anchor */}
        <Card
          className="hover-lift animate-fade-up shadow-sm lg:col-span-2"
          style={{ animationDelay: "240ms" }}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Financial Health</CardTitle>
            <p className="text-xs text-muted-foreground">
              Based on savings, spending & activity
            </p>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center pb-6 pt-2">
            {/* Circular gauge */}
            <div className="relative flex h-36 w-36 items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="none"
                  strokeWidth="10"
                  className={health.track}
                />
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="none"
                  strokeWidth="10"
                  strokeLinecap="round"
                  className={cn(health.ring, "transition-all duration-700 ease-out")}
                  style={{
                    strokeDasharray: circumference,
                    strokeDashoffset,
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  className={cn(
                    "font-display text-3xl font-bold tabular-nums",
                    health.color
                  )}
                >
                  {healthScore}
                </span>
                <span className="text-xs text-muted-foreground">/ 100</span>
              </div>
            </div>
            <p className={cn("mt-3 text-sm font-semibold", health.color)}>
              {health.label}
            </p>
          </CardContent>
        </Card>

        {/* Month Overview */}
        <Card
          className="hover-lift animate-fade-up shadow-sm lg:col-span-3"
          style={{ animationDelay: "300ms" }}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-base">This Month</CardTitle>
            <p className="text-xs text-muted-foreground">
              Expenses vs Income comparison
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Comparison bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Expense ratio</span>
                <span className="font-semibold tabular-nums">
                  {Math.round(expenseRatio)}%
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-700 ease-out"
                  style={{ width: `${expenseRatio}%` }}
                />
              </div>
            </div>

            {/* Quick numbers */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground">Income</p>
                <p className="mt-1 font-display text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  Rs. {income.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground">Expenses</p>
                <p className="mt-1 font-display text-lg font-bold tabular-nums text-red-600 dark:text-red-400">
                  Rs. {expenses.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl border p-3">
              <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <p className="text-xs leading-relaxed text-muted-foreground">
                Health score uses savings rate, expense control, and how
                actively you track transactions.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Recent Transactions ── */}
      <Card
        className="hover-lift animate-fade-up shadow-sm"
        style={{ animationDelay: "360ms" }}
      >
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Recent Transactions</CardTitle>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Latest activity
            </p>
          </div>
          <Link href="/transactions">
            <Button variant="ghost" size="sm" className="gap-1 text-xs">
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {recentTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                <Wallet className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="font-display text-sm font-semibold">
                No transactions yet
              </p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Add your first income or expense to start building your ledger
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                        tx.type === "income"
                          ? "bg-emerald-100 dark:bg-emerald-950"
                          : tx.type === "transfer"
                          ? "bg-blue-100 dark:bg-blue-950"
                          : "bg-red-100 dark:bg-red-950"
                      )}
                    >
                      {tx.type === "income" ? (
                        <ArrowUpRight className="h-4 w-4 text-emerald-600" />
                      ) : tx.type === "transfer" ? (
                        <ArrowRight className="h-4 w-4 text-blue-600" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4 text-red-600" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{tx.title}</p>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <span>{formatDate(tx.date)}</span>
                        <span>·</span>
                        <Badge
                          variant="secondary"
                          className="h-5 px-1.5 text-[10px] font-normal"
                        >
                          {tx.category}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 text-sm font-semibold tabular-nums",
                      tx.type === "income"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : tx.type === "transfer"
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-red-600 dark:text-red-400"
                    )}
                  >
                    {tx.type === "income"
                      ? "+"
                      : tx.type === "expense"
                      ? "-"
                      : ""}
                    Rs. {tx.amount.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}