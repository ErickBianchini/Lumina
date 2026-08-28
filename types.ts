
export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
  TRANSFER = 'transfer',
  CREDIT_CARD_EXPENSE = 'credit_card_expense'
}

export interface Transaction {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: string; // ISO String
  type: TransactionType;
  accountId?: string;
  creditCardId?: string;
  invoiceMonth?: string; // e.g., "2024-05"
  tag?: string;
  notes?: string;
  recurrence?: 'none' | 'daily' | 'weekly' | 'monthly';
  recurrenceCount?: number;
  recurrenceId?: string;
  isPaid?: boolean;
}

export interface GroupedTransactions {
  date: string;
  items: Transaction[];
  total: number;
}

export interface MonthBalance {
  income: number;
  expense: number;
  total: number;
}
