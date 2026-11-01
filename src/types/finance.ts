export type FinanceEntryKind = 'income' | 'expense';

export type FinanceEntry = {
  id: string;
  description: string;
  amount: number;
  date: string;
  category: string;
};

export type FinanceEntryInput = Omit<FinanceEntry, 'id'>;
