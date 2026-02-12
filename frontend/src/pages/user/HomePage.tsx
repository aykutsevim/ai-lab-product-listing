import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchCategories } from "@/api";
import type { Category } from "@/types";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorMessage from "@/components/ErrorMessage";

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    fetchCategories()
      .then((res) => setCategories(res.results))
      .catch((err) => setError(err.message ?? "Failed to load categories"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl">
          Game<span className="text-indigo-600">Vault</span>
        </h1>
        <p className="mt-4 text-lg text-gray-500 max-w-2xl mx-auto">
          Premium game hardware &amp; accessories. Browse our catalog by category.
        </p>
      </div>

      {loading && <LoadingSpinner message="Loading categories..." />}
      {error && <ErrorMessage message={error} onRetry={load} />}

      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-900 to-gray-800 p-8 text-white shadow-lg hover:shadow-xl transition-shadow"
            >
              <div className="relative z-10">
                <h2 className="text-2xl font-bold group-hover:text-indigo-300 transition-colors">
                  {cat.name}
                </h2>
                <p className="mt-2 text-gray-400">
                  {cat.product_count}{" "}
                  {cat.product_count === 1 ? "product" : "products"}
                </p>
              </div>
              <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-indigo-600/20 group-hover:bg-indigo-600/30 transition-colors" />
              <div className="absolute bottom-0 left-0 -mb-6 -ml-6 h-32 w-32 rounded-full bg-indigo-600/10 group-hover:bg-indigo-600/20 transition-colors" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
