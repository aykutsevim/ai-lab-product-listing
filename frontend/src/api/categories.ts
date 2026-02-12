import apiClient from "./client";
import type {
  Category,
  CategoryWriteData,
  PaginatedResponse,
} from "@/types";

export async function fetchCategories(): Promise<PaginatedResponse<Category>> {
  const { data } = await apiClient.get<PaginatedResponse<Category>>(
    "/categories/"
  );
  return data;
}

export async function fetchCategory(slug: string): Promise<Category> {
  const { data } = await apiClient.get<Category>(`/categories/${slug}/`);
  return data;
}

export async function createCategory(
  payload: CategoryWriteData
): Promise<Category> {
  const { data } = await apiClient.post<Category>("/categories/", payload);
  return data;
}

export async function updateCategory(
  slug: string,
  payload: CategoryWriteData
): Promise<Category> {
  const { data } = await apiClient.put<Category>(
    `/categories/${slug}/`,
    payload
  );
  return data;
}

export async function deleteCategory(slug: string): Promise<void> {
  await apiClient.delete(`/categories/${slug}/`);
}
