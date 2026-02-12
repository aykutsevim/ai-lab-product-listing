import apiClient from "./client";
import type {
  PaginatedResponse,
  ProductDetail,
  ProductListItem,
  ProductWriteData,
  ProductSpec,
  ProductVariant,
  ProductImage,
} from "@/types";

// ---------------------------------------------------------------------------
// Product filters
// ---------------------------------------------------------------------------

export interface ProductFilters {
  category?: string;
  brand?: string;
  tag?: string;
  min_price?: string;
  max_price?: string;
  search?: string;
  ordering?: string;
  page?: number;
  page_size?: number;
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

export async function fetchProducts(
  filters?: ProductFilters
): Promise<PaginatedResponse<ProductListItem>> {
  const { data } = await apiClient.get<PaginatedResponse<ProductListItem>>(
    "/products/",
    { params: filters }
  );
  return data;
}

export async function fetchProduct(slug: string): Promise<ProductDetail> {
  const { data } = await apiClient.get<ProductDetail>(`/products/${slug}/`);
  return data;
}

export async function createProduct(
  payload: ProductWriteData
): Promise<ProductDetail> {
  const { data } = await apiClient.post<ProductDetail>("/products/", payload);
  return data;
}

export async function updateProduct(
  slug: string,
  payload: ProductWriteData
): Promise<ProductDetail> {
  const { data } = await apiClient.put<ProductDetail>(
    `/products/${slug}/`,
    payload
  );
  return data;
}

export async function deleteProduct(slug: string): Promise<void> {
  await apiClient.delete(`/products/${slug}/`);
}

// ---------------------------------------------------------------------------
// Nested resources
// ---------------------------------------------------------------------------

export async function fetchProductVariants(
  productSlug: string
): Promise<PaginatedResponse<ProductVariant>> {
  const { data } = await apiClient.get<PaginatedResponse<ProductVariant>>(
    `/products/${productSlug}/variants/`
  );
  return data;
}

export async function createProductVariant(
  productSlug: string,
  payload: { name: string; color: string }
): Promise<ProductVariant> {
  const { data } = await apiClient.post<ProductVariant>(
    `/products/${productSlug}/variants/`,
    payload
  );
  return data;
}

export async function deleteProductVariant(
  productSlug: string,
  id: number
): Promise<void> {
  await apiClient.delete(`/products/${productSlug}/variants/${id}/`);
}

export async function fetchProductImages(
  productSlug: string
): Promise<PaginatedResponse<ProductImage>> {
  const { data } = await apiClient.get<PaginatedResponse<ProductImage>>(
    `/products/${productSlug}/images/`
  );
  return data;
}

export async function createProductImage(
  productSlug: string,
  payload: { url: string; alt: string; variant: number | null }
): Promise<ProductImage> {
  const { data } = await apiClient.post<ProductImage>(
    `/products/${productSlug}/images/`,
    payload
  );
  return data;
}

export async function deleteProductImage(
  productSlug: string,
  id: number
): Promise<void> {
  await apiClient.delete(`/products/${productSlug}/images/${id}/`);
}

export async function fetchProductSpecs(
  productSlug: string
): Promise<PaginatedResponse<ProductSpec>> {
  const { data } = await apiClient.get<PaginatedResponse<ProductSpec>>(
    `/products/${productSlug}/specs/`
  );
  return data;
}

export async function createProductSpec(
  productSlug: string,
  payload: { key: string; value: string }
): Promise<ProductSpec> {
  const { data } = await apiClient.post<ProductSpec>(
    `/products/${productSlug}/specs/`,
    payload
  );
  return data;
}

export async function deleteProductSpec(
  productSlug: string,
  id: number
): Promise<void> {
  await apiClient.delete(`/products/${productSlug}/specs/${id}/`);
}
