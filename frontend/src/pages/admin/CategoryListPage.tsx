import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchCategories, deleteCategory } from "@/api/categories";
import type { Category } from "@/types";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorMessage from "@/components/ErrorMessage";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";

export default function CategoryListPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    fetchCategories()
      .then((res) => setCategories(res.results))
      .catch((err) => setError(err.message ?? "Failed to load categories"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.product_count > 0) {
      setDeleteError(
        `Cannot delete "${deleteTarget.name}" — it has ${deleteTarget.product_count} product(s). Remove or reassign them first.`
      );
      setDeleteTarget(null);
      return;
    }

    deleteCategory(deleteTarget.slug)
      .then(() => {
        setDeleteTarget(null);
        load();
      })
      .catch((err) => {
        setDeleteError(err.message ?? "Failed to delete category");
        setDeleteTarget(null);
      });
  };

  if (loading) return <LoadingSpinner message="Loading categories..." />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Categories</h1>
        <Link
          to="/admin/categories/new"
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors"
        >
          Add Category
        </Link>
      </div>

      {deleteError && (
        <div className="mb-4">
          <ErrorMessage
            message={deleteError}
            onRetry={() => setDeleteError(null)}
          />
        </div>
      )}

      {categories.length === 0 ? (
        <EmptyState
          title="No categories yet"
          message="Create your first category to get started."
          action={{
            label: "Add Category",
            onClick: () => navigate("/admin/categories/new"),
          }}
        />
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left font-medium text-gray-500">
                  Name
                </th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">
                  Slug
                </th>
                <th className="px-6 py-3 text-right font-medium text-gray-500">
                  Products
                </th>
                <th className="px-6 py-3 text-right font-medium text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {cat.name}
                  </td>
                  <td className="px-6 py-4 text-gray-500 font-mono text-xs">
                    {cat.slug}
                  </td>
                  <td className="px-6 py-4 text-right text-gray-600">
                    {cat.product_count}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        to={`/admin/categories/${cat.slug}/edit`}
                        className="text-indigo-600 hover:text-indigo-800 font-medium"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => setDeleteTarget(cat)}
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
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Category"
        message={
          deleteTarget?.product_count
            ? `"${deleteTarget.name}" has ${deleteTarget.product_count} product(s). It cannot be deleted until all products are removed.`
            : `Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`
        }
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
