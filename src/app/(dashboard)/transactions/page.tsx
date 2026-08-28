"use client";

import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Trash2,
  Download,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  Wallet,
  X,
} from "lucide-react";
import { AddTransaction } from "@/components/transactions/add-transaction";
import { useTransactions } from "@/context/transactions-context";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type FilterType = "all" | "income" | "expense" | "transfer";

export default function TransactionsPage() {
  const { transactions, loading, deleteTransaction } = useTransactions();
  const [filter, setFilter] = useState<FilterType>("all");
  const [search, setSearch] = useState("");
  const [exporting, setExporting] = useState(false);

  function handleExport() {
    if (transactions.length === 0) {
      toast.error("No transactions to export");
      return;
    }

    setExporting(true);

    const headers = ["Date", "Title", "Type", "Category", "Amount", "Account"];
    const rows = transactions.map((tx) => [
      tx.date,
      `"${tx.title.replace(/"/g, '""')}"`,
      tx.type,
      tx.category,
      tx.amount,
      tx.account || "",
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `paisaplan-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    setTimeout(() => {
      setExporting(false);
      toast.success("Transactions exported successfully");
    }, 400);
  }

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      const matchesFilter = filter === "all" || tx.type === filter;
      const q = search.toLowerCase().trim();
      const matchesSearch =
        q === "" ||
        tx.title.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        (tx.account && tx.account.toLowerCase().includes(q));
      return matchesFilter && matchesSearch;
    });
  }, [transactions, filter, search]);

  const sorted = useMemo(
    () =>
      [...filtered].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    [filtered]
  );

  const filters: {
    key: FilterType;
    label: string;
    active: string;
  }[] = [
    { key: "all", label: "All", active: "bg-primary text-primary-foreground" },
    {
      key: "income",
      label: "Income",
      active: "bg-emerald-600 text-white hover:bg-emerald-700",
    },
    {
      key: "expense",
      label: "Expense",
      active: "bg-red-600 text-white hover:bg-red-700",
    },
    {
      key: "transfer",
      label: "Transfer",
      active: "bg-blue-600 text-white hover:bg-blue-700",
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="skeleton h-8 w-48 rounded-lg" />
            <div className="skeleton h-4 w-32 rounded-lg" />
          </div>
          <div className="skeleton h-10 w-40 rounded-lg" />
        </div>
        <div className="skeleton h-10 w-full max-w-sm rounded-lg" />
        <div className="space-y-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="skeleton h-16 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Transactions
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {transactions.length} total transaction
            {transactions.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={handleExport}
            disabled={exporting}
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">
              {exporting ? "Exporting..." : "Export"}
            </span>
          </Button>
          <AddTransaction />
        </div>
      </div>

      {/* Search + Segmented filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search title, category, account..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-9"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Segmented control */}
        <div className="flex flex-wrap items-center gap-1 rounded-lg border bg-muted/40 p-1">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-all",
                filter === f.key
                  ? f.active
                  : "text-muted-foreground hover:bg-background hover:text-foreground"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <Card className="hover-lift animate-fade-up shadow-sm overflow-hidden">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            {filter === "all"
              ? "All Transactions"
              : filter === "income"
              ? "Income"
              : filter === "expense"
              ? "Expenses"
              : "Transfers"}
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({sorted.length})
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {sorted.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                <Wallet className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="font-display text-sm font-semibold">
                No transactions found
              </p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                {search
                  ? "Try a different search term or clear filters"
                  : "Add your first entry to start your ledger"}
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {sorted.map((tx, index) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-muted/40 animate-fade-up"
                  style={{ animationDelay: `${index * 40}ms` }}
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
                        <ArrowLeftRight className="h-4 w-4 text-blue-600" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4 text-red-600" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{tx.title}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                        <span>{formatDate(tx.date)}</span>
                        <span>·</span>
                        <Badge
                          variant="secondary"
                          className="h-5 px-1.5 text-[10px] font-normal"
                        >
                          {tx.category}
                        </Badge>
                        {tx.account && (
                          <>
                            <span>·</span>
                            <span>{tx.account}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={cn(
                        "text-sm font-semibold tabular-nums",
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
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground opacity-50 transition-opacity hover:opacity-100 hover:text-red-600"
                      onClick={() => deleteTransaction(tx.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}