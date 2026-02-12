import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { fetchProducts, type ProductFilters } from "@/api/products";
import { fetchCategory } from "@/api/categories";
import type { Category, ProductListItem } from "@/types";
import Breadcrumb from "@/components/Breadcrumb";
import ProductCard from "@/components/ProductCard";
import Pagination from "@/components/Pagination";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorMessage from "@/components/ErrorMessage";
import EmptyState from "@/components/EmptyState";

const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { value: "name", label: "Name A-Z" },
  { value: "-name", label: "Name Z-A" },
  { value: "price", label: "Price: Low to High" },
  { value: "-price", label: "Price: High to Low" },
];

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Read filters from URL
  const currentPage = Number(searchParams.get("page") ?? "1");
  const ordering = searchParams.get("ordering") ?? "name";
  const brandFilter = searchParams.get("brand") ?? "";
  const tagFilter = searchParams.get("tag") ?? "";
  const minPrice = searchParams.get("min_price") ?? "";
  const maxPrice = searchParams.get("max_price") ?? "";

  // Derived filter values from products for the sidebar
  const allBrands = useMemo(() => {
    const brands = new Set(products.map((p) => p.brand));
    return Array.from(brands).sort();
  }, [products]);

  const allTags = useMemo(() => {
    const tags = new Set(products.flatMap((p) => p.tags));
    return Array.from(tags).sort();
  }, [products]);

  const updateParam = useCallback(
    (key: string, value: string) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (value) {
          next.set(key, value);
        } else {
          next.delete(key);
        }
        // Reset to page 1 when filters change (unless changing page itself)
        if (key !== "page") {
          next.delete("page");
        }
        return next;
      });
    },
    [setSearchParams]
  );

  const load = useCallback(() => {
    if (!slug) return;

    setLoading(true);
    setError(null);

    const filters: ProductFilters = {
      category: slug,
      ordering,
      page: currentPage,
      page_size: PAGE_SIZE,
    };
    if (brandFilter) filters.brand = brandFilter;
    if (tagFilter) filters.tag = tagFilter;
    if (minPrice) filters.min_price = minPrice;
    if (maxPrice) filters.max_price = maxPrice;

    Promise.all([
      fetchCategory(slug),
      fetchProducts(filters),
    ])
      .then(([cat, res]) => {
        setCategory(cat);
        setProducts(res.results);
        setTotalCount(res.count);
      })
      .catch((err) => setError(err.message ?? "Failed to load products"))
      .finally(() => setLoading(false));
  }, [slug, ordering, currentPage, brandFilter, tagFilter, minPrice, maxPrice]);

  useEffect(load, [load]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumb
        items={[
          { label: "Home", to: "/" },
          { label: category?.name ?? slug ?? "" },
        ]}
      />

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          {category?.name ?? slug}
        </h1>

        {/* Sort */}
        <select
          value={ordering}
          onChange={(e) => updateParam("ordering", e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm bg-white"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-8">
        {/* Sidebar filters */}
        <aside className="hidden md:block w-56 shrink-0 space-y-6">
          {/* Brand filter */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Brand</h3>
            {allBrands.map((brand) => (
              <label key={brand} className="flex items-center gap-2 text-sm text-gray-700 mb-1 cursor-pointer">
                <input
                  type="radio"
                  name="brand"
                  checked={brandFilter === brand}
                  onChange={() => updateParam("brand", brandFilter === brand ? "" : brand)}
                  className="accent-indigo-600"
                />
                {brand}
              </label>
            ))}
            {brandFilter && (
              <button
                onClick={() => updateParam("brand", "")}
                className="text-xs text-indigo-600 hover:underline mt-1"
              >
                Clear
              </button>
            )}
          </div>

          {/* Price range */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Price Range</h3>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => updateParam("min_price", e.target.value)}
                className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm"
              />
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => updateParam("max_price", e.target.value)}
                className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm"
              />
            </div>
          </div>

          {/* Tag filter */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Tags</h3>
            {allTags.map((tag) => (
              <label key={tag} className="flex items-center gap-2 text-sm text-gray-700 mb-1 cursor-pointer">
                <input
                  type="radio"
                  name="tag"
                  checked={tagFilter === tag}
                  onChange={() => updateParam("tag", tagFilter === tag ? "" : tag)}
                  className="accent-indigo-600"
                />
                {tag}
              </label>
            ))}
            {tagFilter && (
              <button
                onClick={() => updateParam("tag", "")}
                className="text-xs text-indigo-600 hover:underline mt-1"
              >
                Clear
              </button>
            )}
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {loading && <LoadingSpinner message="Loading products..." />}
          {error && <ErrorMessage message={error} onRetry={load} />}

          {!loading && !error && products.length === 0 && (
            <EmptyState
              title="No products found"
              message="Try adjusting your filters."
            />
          )}

          {!loading && !error && products.length > 0 && (
            <>
              <p className="text-sm text-gray-500 mb-4">
                {totalCount} {totalCount === 1 ? "product" : "products"} found
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination
                currentPage={currentPage}
                totalCount={totalCount}
                pageSize={PAGE_SIZE}
                onPageChange={(page) => updateParam("page", String(page))}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
