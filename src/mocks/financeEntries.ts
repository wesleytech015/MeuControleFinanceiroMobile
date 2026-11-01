import type { FinanceEntry, FinanceEntryInput, FinanceEntryKind } from '../types/finance';

const entries: Record<FinanceEntryKind, FinanceEntry[]> = {
  income: [
    { id: 'income-1', description: 'Salário', amount: 4200, date: '2026-10-05', category: 'Trabalho' },
    { id: 'income-2', description: 'Projeto freelance', amount: 650, date: '2026-10-18', category: 'Renda extra' },
  ],
  expense: [
    { id: 'expense-1', description: 'Aluguel', amount: 1450, date: '2026-10-08', category: 'Moradia' },
    { id: 'expense-2', description: 'Compras do mês', amount: 385.9, date: '2026-10-20', category: 'Alimentação' },
  ],
};

let nextId = 3;

function simulateRequest(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 180));
}

export async function listFinanceEntries(kind: FinanceEntryKind): Promise<FinanceEntry[]> {
  await simulateRequest();
  return [...entries[kind]]
    .sort((first, second) => second.date.localeCompare(first.date))
    .map((entry) => ({ ...entry }));
}

export async function createFinanceEntry(
  kind: FinanceEntryKind,
  input: FinanceEntryInput,
): Promise<FinanceEntry> {
  await simulateRequest();
  const entry = { ...input, id: `${kind}-${nextId++}` };
  entries[kind] = [entry, ...entries[kind]];
  return { ...entry };
}

export async function updateFinanceEntry(
  kind: FinanceEntryKind,
  id: string,
  input: FinanceEntryInput,
): Promise<FinanceEntry> {
  await simulateRequest();
  const index = entries[kind].findIndex((entry) => entry.id === id);
  if (index === -1) throw new Error('O lançamento que você tentou editar não foi encontrado.');

  const entry = { ...input, id };
  entries[kind] = entries[kind].map((current) => current.id === id ? entry : current);
  return { ...entry };
}

export async function deleteFinanceEntry(kind: FinanceEntryKind, id: string): Promise<void> {
  await simulateRequest();
  if (!entries[kind].some((entry) => entry.id === id)) {
    throw new Error('O lançamento que você tentou excluir não foi encontrado.');
  }
  entries[kind] = entries[kind].filter((entry) => entry.id !== id);
}
