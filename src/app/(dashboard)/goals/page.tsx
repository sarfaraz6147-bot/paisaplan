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
import { Plus, Trash2, Target, Trophy } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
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
import { cn } from "@/lib/utils";

interface Goal {
  id: string;
  title: string;
  target_amount: number;
  saved_amount: number;
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [targetAmount, setTargetAmount] = useState("");

  const supabase = createClient();

  useEffect(() => {
    async function fetchGoals() {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("goals")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        toast.error("Failed to load goals");
      } else if (data) {
        setGoals(data as Goal[]);
      }
      setLoading(false);
    }

    fetchGoals();
  }, []);

  async function handleAddGoal(e: React.FormEvent) {
    e.preventDefault();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error("You must be logged in");
      return;
    }

    const { data, error } = await supabase
      .from("goals")
      .insert([
        {
          title,
          target_amount: Number(targetAmount),
          saved_amount: 0,
          user_id: user.id,
        },
      ])
      .select()
      .single();

    if (error) {
      toast.error("Failed to add goal");
      return;
    }

    if (data) {
      setGoals((prev) => [data as Goal, ...prev]);
      toast.success("Goal created!");
      setTitle("");
      setTargetAmount("");
      setOpen(false);
    }
  }

  async function handleAddMoney(goal: Goal) {
    const amountStr = prompt(`How much do you want to add to "${goal.title}"?`);
    if (!amountStr) return;

    const amount = Number(amountStr);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    const newSaved = goal.saved_amount + amount;

    const { error } = await supabase
      .from("goals")
      .update({ saved_amount: newSaved })
      .eq("id", goal.id);

    if (error) {
      toast.error("Failed to update goal");
      return;
    }

    setGoals((prev) =>
      prev.map((g) =>
        g.id === goal.id ? { ...g, saved_amount: newSaved } : g
      )
    );
    toast.success(`Rs. ${amount.toLocaleString()} added!`);
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("goals").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete goal");
      return;
    }
    setGoals((prev) => prev.filter((g) => g.id !== id));
    toast.success("Goal deleted");
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="skeleton h-8 w-28 rounded-lg" />
            <div className="skeleton h-4 w-52 rounded-lg" />
          </div>
          <div className="skeleton h-10 w-28 rounded-lg" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-56 rounded-2xl" />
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
            Goals
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Save for the things that matter to you
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                New Goal
              </Button>
            }
          />
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle>Create New Goal</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddGoal} className="space-y-4 mt-2">
              <div className="space-y-2">
                <Label>Goal Title</Label>
                <Input
                  placeholder="e.g. New Laptop, Trip to Murree"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Target Amount (Rs.)</Label>
                <Input
                  type="number"
                  placeholder="e.g. 150000"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  required
                  min="1"
                />
              </div>
              <Button type="submit" className="w-full">
                Create Goal
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Goals */}
      {goals.length === 0 ? (
        <Card className="hover-lift animate-fade-up shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
              <Target className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="font-display text-sm font-semibold">
              No savings goals yet
            </p>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              Create your first goal and start building towards it
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {goals.map((goal, index) => {
            const percentage = Math.min(
              (goal.saved_amount / goal.target_amount) * 100,
              100
            );
            const remaining = Math.max(
              goal.target_amount - goal.saved_amount,
              0
            );
            const isComplete = goal.saved_amount >= goal.target_amount;

            return (
              <Card
                key={goal.id}
                className={cn(
                  "group hover-lift animate-fade-up shadow-sm",
                  isComplete &&
                    "border-[var(--gold)]/40 bg-[var(--gold)]/5 dark:border-[var(--gold)]/30"
                )}
                style={{ animationDelay: `${index * 70}ms` }}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-xl",
                          isComplete
                            ? "bg-[var(--gold)]/20"
                            : "bg-primary/10"
                        )}
                      >
                        {isComplete ? (
                          <Trophy className="h-5 w-5 text-[var(--gold)]" />
                        ) : (
                          <Target className="h-5 w-5 text-primary" />
                        )}
                      </div>
                      <div>
                        <CardTitle className="text-base font-semibold">
                          {goal.title}
                        </CardTitle>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {isComplete ? "Completed" : "In progress"}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground opacity-100 transition-opacity hover:text-red-600 sm:opacity-0 sm:group-hover:opacity-100"
                      onClick={() => handleDelete(goal.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Saved</p>
                      <p className="font-display text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                        Rs. {goal.saved_amount.toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Target</p>
                      <p className="text-sm font-semibold tabular-nums text-muted-foreground">
                        Rs. {goal.target_amount.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium tabular-nums">
                        {Math.round(percentage)}%
                      </span>
                      {!isComplete && (
                        <span className="text-muted-foreground">
                          Rs. {remaining.toLocaleString()} to go
                        </span>
                      )}
                    </div>
                    <Progress
                      value={percentage}
                      className={cn(
                        "h-2.5 transition-all duration-700 ease-out",
                        isComplete && "[&>div]:bg-[var(--gold)]"
                      )}
                    />
                  </div>

                  {isComplete ? (
                    <div className="rounded-lg border border-[var(--gold)]/30 bg-[var(--gold)]/10 px-3 py-2.5 text-center text-xs font-medium text-[var(--gold-foreground)] dark:text-[var(--gold)]">
                      Goal completed — well done
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      onClick={() => handleAddMoney(goal)}
                    >
                      Add Money
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}