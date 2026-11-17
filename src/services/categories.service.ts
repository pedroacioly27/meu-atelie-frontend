
import api from "./api";
import type { Category, CreateCategoryPayload } from "../types";

export async function getCategories() {
  const { data } = await api.get<Category[]>("/categories");
  return data;
}

export async function getCategory(id: number) {
  const { data } = await api.get<Category>(`/categories/${id}`);
  return data;
}

export async function createCategory(payload: CreateCategoryPayload) {
  const { data } = await api.post<Category>("/categories", payload);
  return data;
}

export async function updateCategory(
  id: number,
  payload: CreateCategoryPayload,
) {
  const { data } = await api.patch<Category>(`/categories/${id}`, payload);
  return data;
}

export async function deleteCategory(id: number) {
  await api.delete(`/categories/${id}`);
}
