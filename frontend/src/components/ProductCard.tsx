import { Link } from "react-router-dom";
import type { ProductListItem } from "@/types";
import PriceDisplay from "./PriceDisplay";
import TagBadge from "./TagBadge";

interface ProductCardProps {
  product: ProductListItem;
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <Link
      to={`/product/${product.slug}`}
      className="group bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
    >
      {/* Image */}
      <div className="aspect-square bg-gray-100 overflow-hidden">
        {product.image ? (
          <img
            src={product.image.url}
            alt={product.image.alt}
            className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            No image
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
          {product.brand}
        </p>
        <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-2">
          {product.name}
        </h3>
        <p className="mt-1 text-sm text-gray-500 line-clamp-2">
          {product.short_description}
        </p>
        <div className="mt-3 flex items-center justify-between">
          <PriceDisplay price={product.price} currency={product.currency} />
        </div>
        {product.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {product.tags.slice(0, 3).map((tag) => (
              <TagBadge key={tag} tag={tag} size="sm" />
            ))}
            {product.tags.length > 3 && (
              <span className="text-xs text-gray-400">
                +{product.tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
