import apiClient from "./client";
import type { PaginatedResponse, ProductTag } from "@/types";

export async function fetchTags(): Promise<PaginatedResponse<ProductTag>> {
  const { data } = await apiClient.get<PaginatedResponse<ProductTag>>(
    "/tags/",
    { params: { page_size: 100 } }
  );
  return data;
}

export async function createTag(
  payload: { name: string; slug: string }
): Promise<ProductTag> {
  const { data } = await apiClient.post<ProductTag>("/tags/", payload);
  return data;
}

export async function deleteTag(slug: string): Promise<void> {
  await apiClient.delete(`/tags/${slug}/`);
}
