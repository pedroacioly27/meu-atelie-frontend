import api from './api'

import type {
  Order,
} from '../types'

export async function getOrders() {
  const { data } = await api.get<Order[]>('/orders')

  return data
}

export async function getOrder(id: number) {
  const { data } = await api.get<Order>(
    `/orders/${id}`,
  )

  return data
}

export async function createOrder(payload: {
  clientName: string
  description?: string
}) {
  const { data } = await api.post<Order>(
    '/orders',
    payload,
  )

  return data
}

export async function updateOrder(
  id: number,
  payload: {
    clientName?: string
    description?: string
  },
) {
  const { data } = await api.patch<Order>(
    `/orders/${id}`,
    payload,
  )

  return data
}

export async function deleteOrder(id: number) {
  await api.delete(`/orders/${id}`)
}