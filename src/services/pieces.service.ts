import api from "./api";
import type { Piece } from "../types";

export async function getPiece(id: number) {
  const { data } = await api.get<Piece>(`/pieces/${id}`);

  return data;
}

export async function createPiece(payload: { name: string; orderId: number }) {
  const { data } = await api.post<Piece>("/pieces", payload);

  return data;
}

export async function getPieces() {
  const response = await api.get("/pieces");
  return response.data;
}

export async function searchPieces(pieceName: string) {
  const response = await api.get("/pieces", {
    params: {
      pieceName,
    },
  });

  return response.data;
}

export async function updatePiece(
  id: number,
  payload: {
    name?: string;
    orderId?: number;
  },
) {
  const { data } = await api.patch<Piece>(`/pieces/${id}`, payload);

  return data;
}

export async function deletePiece(id: number) {
  await api.delete(`/pieces/${id}`);
}
