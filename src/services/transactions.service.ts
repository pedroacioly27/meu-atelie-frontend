
import api from "./api";

import type {
  Transaction,
  CreateTransactionPayload,
  TransactionSummary,
} from "../types";

export async function getTransactions() {
  const { data } = await api.get<Transaction[]>("/transactions");
  return data;
}

export async function getTransaction(id: number) {
  const { data } = await api.get<Transaction>(`/transactions/${id}`);
  return data;
}

export async function createTransaction(payload: CreateTransactionPayload) {
  const { data } = await api.post<Transaction>("/transactions", payload);
  return data;
}

export async function updateTransaction(
  id: number,
  payload: Partial<CreateTransactionPayload>,
) {
  const { data } = await api.patch<Transaction>(
    `/transactions/${id}`,
    payload,
  );

  return data;
}

export async function deleteTransaction(id: number) {
  await api.delete(`/transactions/${id}`);
}

export async function getTransactionSummary(filters?: {
  startDate?: string;
  endDate?: string;
}) {
  const params = new URLSearchParams();

  if (filters?.startDate) {
    params.append("startDate", filters.startDate);
  }

  if (filters?.endDate) {
    params.append("endDate", filters.endDate);
  }

  const { data } = await api.get<TransactionSummary>(
    "/transactions/summary",
    { params },
  );

  return data;
}
