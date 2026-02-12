import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchCategories } from "@/api/categories";
import { fetchProducts } from "@/api/products";
import type { Category } from "@/types";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorMessage from "@/components/ErrorMessage";

export default function DashboardPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    Promise.all([
      fetchCategories(),
      fetchProducts({ page_size: 1 }),
    ])
      .then(([catRes, prodRes]) => {
        setCategories(catRes.results);
        setTotalProducts(prodRes.count);
      })
      .catch((err) => setError(err.message ?? "Failed to load data"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>

      {/* Stats cards */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <p className="text-sm text-gray-500">Total Products</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">
            {totalProducts}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <p className="text-sm text-gray-500">Total Categories</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">
            {categories.length}
          </p>
        </div>
      </div>

      {/* Products per category */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Products by Category
        </h2>
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left font-medium text-gray-500">
                  Category
                </th>
                <th className="px-6 py-3 text-right font-medium text-gray-500">
                  Products
                </th>
                <th className="px-6 py-3 text-right font-medium text-gray-500">
                  Share
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td className="px-6 py-3 font-medium text-gray-900">
                    {cat.name}
                  </td>
                  <td className="px-6 py-3 text-right text-gray-600">
                    {cat.product_count}
                  </td>
                  <td className="px-6 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-indigo-600 rounded-full h-2"
                          style={{
                            width: `${
                              totalProducts > 0
                                ? (cat.product_count / totalProducts) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                      <span className="text-gray-500 w-10 text-right">
                        {totalProducts > 0
                          ? Math.round(
                              (cat.product_count / totalProducts) * 100
                            )
                          : 0}
                        %
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick actions */}
      <div className="mt-8 flex gap-4">
        <Link
          to="/admin/products/new"
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors"
        >
          Add Product
        </Link>
        <Link
          to="/admin/categories/new"
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
        >
          Add Category
        </Link>
      </div>
    </div>
  );
}
