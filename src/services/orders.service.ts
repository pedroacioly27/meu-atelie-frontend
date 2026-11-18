import api from "./api";
import type { Order } from "../types";

export async function getOrders(filters?: {
  deliveryDate?: string;
  hideCompleted?: boolean;
  onlyWithDeliveryDate?: boolean;
  clientName?: string;
}) {
  const params = new URLSearchParams();

  if (filters?.deliveryDate) {
    params.append("deliveryDate", filters.deliveryDate);
  }

  if (filters?.hideCompleted !== undefined) {
    params.append("hideCompleted", String(filters.hideCompleted));
  }

  if (filters?.onlyWithDeliveryDate !== undefined) {
    params.append("onlyWithDeliveryDate", String(filters.onlyWithDeliveryDate));
  }

  if (filters?.clientName) {
    params.append("clientName", filters.clientName);
  }

  const { data } = await api.get<Order[]>("/orders", { params });
  return data;
}

export async function getOrder(id: number) {
  const { data } = await api.get<Order>(`/orders/${id}`);
  return data;
}

export async function createOrder(payload: {
  clientName: string;
  description?: string;
  deliveryDate?: string | null;
  totalAmount?: number;
  paidAmount?: number;
  status?: Order["status"];
}) {
  const { data } = await api.post<Order>("/orders", payload);
  return data;
}

export async function updateOrder(
  id: number,
  payload: {
    clientName?: string;
    description?: string;
    deliveryDate?: string | null;
    totalAmount?: number;
    paidAmount?: number;
    status?: Order["status"];
    reopenMistake?: boolean;
  },
) {
  const { data } = await api.patch<Order>(`/orders/${id}`, payload);
  return data;
}

export async function deleteOrder(id: number, refunded: boolean) {
  await api.delete(`/orders/${id}`, {
    data: { refunded },
  });
}
