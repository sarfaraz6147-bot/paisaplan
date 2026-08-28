import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  ArrowRight,
  Wallet,
  Target,
  PieChart,
  Shield,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary shadow-sm">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="font-display text-[15px] font-semibold tracking-tight leading-none">
                PaisaPlan
              </span>
              <span className="text-[10px] text-muted-foreground">
                Finance Manager
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Login
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-20 text-center sm:pt-28">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border bg-muted/40 px-3 py-1 text-xs text-muted-foreground">
          <Shield className="h-3.5 w-3.5 text-primary" />
          Built for students & smart spenders
        </div>

        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
          Take control of your{" "}
          <span className="text-primary">money</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground sm:text-lg">
          PaisaPlan helps you track expenses, set budgets, save for goals, and
          understand where every rupee goes — in one clean ledger.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/signup">
            <Button size="lg" className="gap-2 px-8">
              Start for Free
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="px-8">
              Login
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 pb-24">
        <div className="grid gap-5 sm:grid-cols-3">
          <div className="hover-lift rounded-2xl border bg-card p-6 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <Wallet className="h-5 w-5 text-primary" />
            </div>
            <h3 className="font-display text-base font-semibold">
              Track Everything
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Record income, expenses, and transfers with categories, accounts,
              and smart filters.
            </p>
          </div>

          <div className="hover-lift rounded-2xl border bg-card p-6 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--gold)]/15">
              <Target className="h-5 w-5 text-[var(--gold)]" />
            </div>
            <h3 className="font-display text-base font-semibold">
              Budgets & Goals
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Set monthly limits and savings goals. Stay on track with clear
              progress indicators.
            </p>
          </div>

          <div className="hover-lift rounded-2xl border bg-card p-6 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-950">
              <PieChart className="h-5 w-5 text-blue-600" />
            </div>
            <h3 className="font-display text-base font-semibold">
              Clear Analytics
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Charts and insights show exactly where your money is going each
              month.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} PaisaPlan. Built for students & smart
        spenders.
      </footer>
    </div>
  );
}