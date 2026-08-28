"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Plus, Trash2, Pencil, Wallet, AlertTriangle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useTransactions } from "@/context/transactions-context";
import { Budget } from "@/types";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { categories } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

function getBudgetStatus(percentage: number) {
  if (percentage >= 100) {
    return {
      label: "Exceeded",
      color: "text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-950/50",
      bar: "[&>div]:bg-red-500",
      message: "Budget limit crossed",
      showWarning: true,
    };
  }
  if (percentage >= 80) {
    return {
      label: "Almost Full",
      color:
        "text-orange-700 bg-orange-100 dark:text-orange-400 dark:bg-orange-950/50",
      bar: "[&>div]:bg-orange-500",
      message: "Nearing your limit",
      showWarning: false,
    };
  }
  if (percentage >= 50) {
    return {
      label: "On Track",
      color:
        "text-amber-700 bg-amber-100 dark:text-amber-400 dark:bg-amber-950/50",
      bar: "[&>div]:bg-[var(--gold)]",
      message: "Half of budget used",
      showWarning: false,
    };
  }
  return {
    label: "Healthy",
    color:
      "text-emerald-700 bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-950/50",
    bar: "[&>div]:bg-emerald-500",
    message: "Looking good",
    showWarning: false,
  };
}

export default function BudgetsPage() {
  const { transactions } = useTransactions();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  const supabase = createClient();
  const currentMonth = new Date().toISOString().slice(0, 7);

  useEffect(() => {
    async function fetchBudgets() {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("budgets")
        .select("*")
        .eq("user_id", user.id)
        .eq("month", currentMonth);

      if (error) {
        toast.error("Failed to load budgets");
      } else if (data) {
        setBudgets(data as Budget[]);
      }
      setLoading(false);
    }

    fetchBudgets();
  }, []);

  function getSpent(category: string) {
    return transactions
      .filter(
        (t) =>
          t.type === "expense" &&
          t.category === category &&
          t.date.startsWith(currentMonth)
      )
      .reduce((sum, t) => sum + t.amount, 0);
  }

  async function handleAddBudget(e: React.FormEvent) {
    e.preventDefault();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error("You must be logged in");
      return;
    }

    const { data, error } = await supabase
      .from("budgets")
      .insert([
        {
          category,
          amount: Number(amount),
          month: currentMonth,
          user_id: user.id,
        },
      ])
      .select()
      .single();

    if (error) {
      toast.error("Failed to add budget");
      return;
    }

    if (data) {
      setBudgets((prev) => [...prev, data as Budget]);
      toast.success("Budget added");
      setCategory("");
      setAmount("");
      setOpen(false);
    }
  }

  async function handleEditBudget(e: React.FormEvent) {
    e.preventDefault();
    if (!editingBudget) return;

    const { error } = await supabase
      .from("budgets")
      .update({ amount: Number(amount) })
      .eq("id", editingBudget.id);

    if (error) {
      toast.error("Failed to update budget");
      return;
    }

    setBudgets((prev) =>
      prev.map((b) =>
        b.id === editingBudget.id ? { ...b, amount: Number(amount) } : b
      )
    );
    toast.success("Budget updated");
    setEditOpen(false);
    setEditingBudget(null);
    setAmount("");
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("budgets").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete budget");
      return;
    }
    setBudgets((prev) => prev.filter((b) => b.id !== id));
    toast.success("Budget deleted");
  }

  function openEdit(budget: Budget) {
    setEditingBudget(budget);
    setAmount(budget.amount.toString());
    setEditOpen(true);
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="skeleton h-8 w-36 rounded-lg" />
            <div className="skeleton h-4 w-56 rounded-lg" />
          </div>
          <div className="skeleton h-10 w-32 rounded-lg" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-52 rounded-2xl" />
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
            Budgets
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your monthly spending limits
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Add Budget
              </Button>
            }
          />
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle>Create Budget</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddBudget} className="space-y-4 mt-2">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={category}
                  onValueChange={(value) => {
                    if (value) setCategory(value);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories
                      .filter(
                        (c) =>
                          !["Allowance", "Freelancing", "Salary"].includes(c)
                      )
                      .map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Budget Amount (Rs.)</Label>
                <Input
                  type="number"
                  placeholder="e.g. 8000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  min="1"
                />
              </div>
              <Button type="submit" className="w-full">
                Save Budget
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Edit Budget — {editingBudget?.category}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditBudget} className="space-y-4 mt-2">
            <div className="space-y-2">
              <Label>New Amount (Rs.)</Label>
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                min="1"
              />
            </div>
            <Button type="submit" className="w-full">
              Update Budget
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Cards */}
      {budgets.length === 0 ? (
        <Card className="hover-lift animate-fade-up shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
              <Wallet className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="font-display text-sm font-semibold">
              No budgets set for this month
            </p>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              Create your first budget to start tracking spending limits
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {budgets.map((budget, index) => {
            const spent = getSpent(budget.category);
            const rawPercentage = (spent / budget.amount) * 100;
            const percentage = Math.min(rawPercentage, 100);
            const remaining = Math.max(budget.amount - spent, 0);
            const status = getBudgetStatus(rawPercentage);

            return (
              <Card
                key={budget.id}
                className="group hover-lift animate-fade-up shadow-sm"
                style={{ animationDelay: `${index * 70}ms` }}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base font-semibold">
                        {budget.category}
                      </CardTitle>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Monthly budget
                      </p>
                    </div>
                    <div className="flex items-center gap-0.5 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-primary"
                        onClick={() => openEdit(budget)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-red-600"
                        onClick={() => handleDelete(budget.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Spent</p>
                      <p className="font-display text-lg font-bold tabular-nums">
                        Rs. {spent.toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Remaining</p>
                      <p className="text-sm font-semibold tabular-nums text-muted-foreground">
                        Rs. {remaining.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium tabular-nums">
                        {Math.round(rawPercentage)}%
                      </span>
                      <span className="text-muted-foreground">
                        of Rs. {budget.amount.toLocaleString()}
                      </span>
                    </div>
                    <Progress
                      value={percentage}
                      className={cn(
                        "h-2.5 transition-all duration-700 ease-out",
                        status.bar
                      )}
                    />
                  </div>

                  <div
                    className={cn(
                      "flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium",
                      status.color
                    )}
                  >
                    <span className="flex items-center gap-1.5">
                      {status.showWarning && (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      )}
                      {status.label}
                    </span>
                    <span className="opacity-80">{status.message}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}