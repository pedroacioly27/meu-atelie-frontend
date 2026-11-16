export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Part {
  id: number;
  name: string;
  weight: number;
  piece?: Piece;
}

export interface Piece {
  id: number;
  name: string;
  order?: Order;
  parts?: Part[];
}

export interface Order {
  id: number;
  orderNumber: number;
  clientName: string;
  description?: string;
  deliveryDate?: string | null;
  totalAmount: number | null;
  paidAmount: number | null;
  status: "PENDING" | "IN_PRODUCTION" | "COMPLETED";
  pieces?: Piece[];
  createdAt?: string;
}

export interface LoginResponse {
  access_token: string;
  user?: User;
}

export interface Category {
  id: number;
  name: string;
}

export interface CreateCategoryPayload {
  name: string;
}

export enum TransactionType {
  INCOME = "INCOME",
  EXPENSE = "EXPENSE",
}

export interface Transaction {
  id: number;
  description: string;
  amount: number;
  type: TransactionType;
  date: string;
  category: Category | null;
  order?: Order | null;
}

export interface CreateTransactionPayload {
  description: string;
  amount: number;
  type: TransactionType;
  date: string;
  categoryId?: number | null;
}

export interface TransactionSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}
