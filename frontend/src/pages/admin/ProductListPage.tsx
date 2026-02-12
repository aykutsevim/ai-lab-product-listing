import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { fetchProducts, deleteProduct } from "@/api/products";
import type { ProductListItem } from "@/types";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorMessage from "@/components/ErrorMessage";
import ConfirmDialog from "@/components/ConfirmDialog";
import Pagination from "@/components/Pagination";
import EmptyState from "@/components/EmptyState";

const PAGE_SIZE = 12;

export default function ProductListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentPage = Number(searchParams.get("page") ?? "1");
  const searchQuery = searchParams.get("search") ?? "";

  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductListItem | null>(
    null
  );

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchProducts({
      page: currentPage,
      page_size: PAGE_SIZE,
      search: searchQuery || undefined,
      ordering: "name",
    })
      .then((res) => {
        setProducts(res.results);
        setTotalCount(res.count);
      })
      .catch((err) => setError(err.message ?? "Failed to load products"))
      .finally(() => setLoading(false));
  }, [currentPage, searchQuery]);

  useEffect(load, [load]);

  const handleSearch = (value: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) {
        next.set("search", value);
      } else {
        next.delete("search");
      }
      next.delete("page");
      return next;
    });
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteProduct(deleteTarget.slug)
      .then(() => {
        setDeleteTarget(null);
        load();
      })
      .catch((err) => {
        setError(err.message ?? "Failed to delete product");
        setDeleteTarget(null);
      });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Products</h1>
        <Link
          to="/admin/products/new"
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors"
        >
          Add Product
        </Link>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          className="w-full sm:w-80 border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      {error && (
        <div className="mb-4">
          <ErrorMessage message={error} onRetry={load} />
        </div>
      )}

      {loading && <LoadingSpinner message="Loading products..." />}

      {!loading && products.length === 0 && (
        <EmptyState
          title="No products found"
          message={
            searchQuery
              ? "Try a different search term."
              : "Create your first product to get started."
          }
          action={
            searchQuery
              ? undefined
              : {
                  label: "Add Product",
                  onClick: () => navigate("/admin/products/new"),
                }
          }
        />
      )}

      {!loading && products.length > 0 && (
        <>
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-500 w-16">
                    Image
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500 hidden sm:table-cell">
                    Category
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500 hidden md:table-cell">
                    Brand
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-gray-500">
                    Price
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="w-12 h-12 bg-gray-100 rounded overflow-hidden">
                        {p.image ? (
                          <img
                            src={p.image.url}
                            alt={p.image.alt}
                            className="w-full h-full object-contain p-1"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">
                            N/A
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-gray-900">
                        {p.name}
                      </span>
                      <span className="block text-xs text-gray-400 font-mono">
                        {p.product_id}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">
                      {p.category.name}
                    </td>
                    <td className="px-4 py-3 text-gray-600 hidden md:table-cell">
                      {p.brand}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-gray-900">
                      ${parseFloat(p.price).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Link
                          to={`/admin/products/${p.slug}/edit`}
                          className="text-indigo-600 hover:text-indigo-800 font-medium"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => setDeleteTarget(p)}
                          className="text-red-600 hover:text-red-800 font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalCount={totalCount}
            pageSize={PAGE_SIZE}
            onPageChange={(page) =>
              setSearchParams((prev) => {
                const next = new URLSearchParams(prev);
                next.set("page", String(page));
                return next;
              })
            }
          />
        </>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This will also remove all specs, variants, and images. This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
