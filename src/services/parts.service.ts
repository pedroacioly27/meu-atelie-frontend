import api from './api'

import type {
  Part,
} from '../types'

export async function getPart(id: number) {
  const { data } = await api.get<Part>(
    `/parts/${id}`,
  )

  return data
}

export async function createPart(payload: {
  name: string
  weight: number
  pieceId: number
}) {
  const { data } = await api.post<Part>(
    '/parts',
    payload,
  )

  return data
}

export async function updatePart(
  id: number,
  payload: {
    name?: string
    weight?: number
    pieceId?: number
  },
) {
  const { data } = await api.patch<Part>(
    `/parts/${id}`,
    payload,
  )

  return data
}

export async function deletePart(id: number) {
  await api.delete(`/parts/${id}`)
}