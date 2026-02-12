import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchProduct } from "@/api/products";
import type { ProductDetail } from "@/types";
import Breadcrumb from "@/components/Breadcrumb";
import PriceDisplay from "@/components/PriceDisplay";
import TagBadge from "@/components/TagBadge";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorMessage from "@/components/ErrorMessage";

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    null
  );

  const load = () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    fetchProduct(slug)
      .then((p) => {
        setProduct(p);
        // Select first variant by default
        if (p.variants.length > 0) {
          setSelectedVariantId(p.variants[0]!.id);
        }
      })
      .catch((err) => setError(err.message ?? "Failed to load product"))
      .finally(() => setLoading(false));
  };

  useEffect(load, [slug]);

  // Current image based on selected variant
  const currentImage =
    product?.images.find((img) => img.variant === selectedVariantId) ??
    product?.images[0] ??
    null;

  if (loading) return <LoadingSpinner message="Loading product..." />;
  if (error)
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ErrorMessage message={error} onRetry={load} />
      </div>
    );
  if (!product) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumb
        items={[
          { label: "Home", to: "/" },
          {
            label: product.category.name,
            to: `/category/${product.category.slug}`,
          },
          { label: product.name },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Image gallery */}
        <div>
          {/* Main image */}
          <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
            {currentImage ? (
              <img
                src={currentImage.url}
                alt={currentImage.alt}
                className="w-full h-full object-contain p-6"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                No image available
              </div>
            )}
          </div>

          {/* Thumbnail strip */}
          {product.images.length > 1 && (
            <div className="mt-4 flex gap-3">
              {product.images.map((img) => (
                <button
                  key={img.id}
                  onClick={() => setSelectedVariantId(img.variant)}
                  className={`w-20 h-20 rounded-lg border-2 overflow-hidden bg-gray-50 ${
                    (img.variant === selectedVariantId) ||
                    (!selectedVariantId && img === product.images[0])
                      ? "border-indigo-600"
                      : "border-gray-200 hover:border-gray-400"
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.alt}
                    className="w-full h-full object-contain p-1"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product info */}
        <div>
          <p className="text-sm text-gray-500 uppercase tracking-wide">
            {product.brand}
          </p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            {product.name}
          </h1>

          <div className="mt-4">
            <PriceDisplay
              price={product.price}
              currency={product.currency}
              className="text-2xl"
            />
          </div>

          {/* Short description */}
          <p className="mt-4 text-lg text-indigo-700 bg-indigo-50 rounded-lg p-4 font-medium">
            {product.short_description}
          </p>

          {/* Description */}
          <p className="mt-6 text-gray-600 leading-relaxed">
            {product.description}
          </p>

          {/* Variant selector */}
          {product.variants.length > 0 && (
            <div className="mt-8">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">
                Color
              </h3>
              <div className="flex gap-3">
                {product.variants.map((variant) => (
                  <button
                    key={variant.id}
                    onClick={() => setSelectedVariantId(variant.id)}
                    title={variant.name}
                    className={`w-10 h-10 rounded-full border-2 transition-all ${
                      selectedVariantId === variant.id
                        ? "border-indigo-600 ring-2 ring-indigo-200"
                        : "border-gray-300 hover:border-gray-500"
                    }`}
                    style={{ backgroundColor: variant.color }}
                  />
                ))}
              </div>
              <p className="mt-2 text-sm text-gray-500">
                {product.variants.find((v) => v.id === selectedVariantId)
                  ?.name ?? ""}
              </p>
            </div>
          )}

          {/* Tags */}
          {product.tags.length > 0 && (
            <div className="mt-8">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">
                Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <TagBadge key={tag} tag={tag} />
                ))}
              </div>
            </div>
          )}

          {/* Specs */}
          {product.specs.length > 0 && (
            <div className="mt-8">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">
                Specifications
              </h3>
              <table className="w-full text-sm">
                <tbody>
                  {product.specs.map((spec) => (
                    <tr key={spec.id} className="border-b border-gray-100">
                      <td className="py-2.5 pr-4 font-medium text-gray-700 capitalize w-1/3">
                        {spec.key}
                      </td>
                      <td className="py-2.5 text-gray-600">{spec.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
