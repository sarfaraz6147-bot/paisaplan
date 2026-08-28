export type TransactionType = "income" | "expense" | "transfer";

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
  account?: string;
  note?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  type: TransactionType | "both";
}

export interface Budget {
  id: string;
  category: string;
  amount: number;
  month: string; // format: "2026-08"
}