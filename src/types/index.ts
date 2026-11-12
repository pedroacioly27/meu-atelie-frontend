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
