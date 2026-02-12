// ---------------------------------------------------------------------------
// API model types — mirrors backend Django models
// ---------------------------------------------------------------------------

export interface Category {
  id: number;
  name: string;
  slug: string;
  product_count: number;
  created_at: string;
  updated_at: string;
}

export interface ProductTag {
  id: number;
  name: string;
  slug: string;
}

export interface ProductSpec {
  id: number;
  key: string;
  value: string;
}

export interface ProductVariant {
  id: number;
  name: string;
  color: string;
}

export interface ProductImage {
  id: number;
  url: string;
  alt: string;
  variant: number | null;
}

export interface ProductListItem {
  id: number;
  product_id: string;
  name: string;
  slug: string;
  category: Category;
  brand: string;
  price: string;
  currency: string;
  short_description: string;
  subcategory: string | null;
  tags: string[];
  image: { url: string; alt: string } | null;
}

export interface ProductDetail {
  id: number;
  product_id: string;
  name: string;
  slug: string;
  category: Category;
  brand: string;
  price: string;
  currency: string;
  short_description: string;
  description: string;
  subcategory: string | null;
  tags: string[];
  specs: ProductSpec[];
  variants: ProductVariant[];
  images: ProductImage[];
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// API response types
// ---------------------------------------------------------------------------

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// ---------------------------------------------------------------------------
// Write / form types
// ---------------------------------------------------------------------------

export interface ProductWriteData {
  product_id: string;
  name: string;
  slug: string;
  category: string; // category slug
  brand: string;
  price: string;
  currency: string;
  short_description: string;
  description: string;
  subcategory: string;
  tags: string[];
  specs: { key: string; value: string }[];
  variants: { name: string; color: string }[];
  images: { url: string; alt: string; variant: number | null }[];
}

export interface CategoryWriteData {
  name: string;
  slug: string;
}

// ---------------------------------------------------------------------------
// AI types
// ---------------------------------------------------------------------------

export interface AIStatus {
  enabled: boolean;
  reachable: boolean;
  model: string | null;
}

export interface GenerateDescriptionRequest {
  name: string;
  brand: string;
  category: string;
  specs?: Record<string, string>;
  tags?: string[];
}

export interface GenerateDescriptionResponse {
  short_description: string;
  description: string;
}

export interface SuggestTagsRequest {
  name: string;
  brand: string;
  category: string;
  description?: string;
}

export interface SuggestTagsResponse {
  tags: string[];
}
