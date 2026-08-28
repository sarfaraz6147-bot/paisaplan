import { Sidebar } from "@/components/layout/sidebar";
import { TransactionsProvider } from "@/context/transactions-context";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TransactionsProvider>
      <div className="flex min-h-screen flex-col bg-muted/30 lg:flex-row">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl p-4 md:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </TransactionsProvider>
  );
}