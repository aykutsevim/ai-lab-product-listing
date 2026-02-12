import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { fetchProduct, createProduct, updateProduct } from "@/api/products";
import { fetchCategories } from "@/api/categories";
import { fetchTags } from "@/api/tags";
import { fetchAIStatus, generateDescription, suggestTags } from "@/api/ai";
import type {
  AIStatus,
  Category,
  ProductTag,
  ProductWriteData,
} from "@/types";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorMessage from "@/components/ErrorMessage";
import TagBadge from "@/components/TagBadge";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

interface SpecRow {
  key: string;
  value: string;
}
interface VariantRow {
  name: string;
  color: string;
}
interface ImageRow {
  url: string;
  alt: string;
  variant: number | null;
}

export default function ProductFormPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const isEdit = Boolean(slug);

  // Reference data
  const [categories, setCategories] = useState<Category[]>([]);
  const [allTags, setAllTags] = useState<ProductTag[]>([]);
  const [aiStatus, setAiStatus] = useState<AIStatus>({
    enabled: false,
    reachable: false,
    model: null,
  });

  // Form state
  const [productId, setProductId] = useState("");
  const [name, setName] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [autoSlug, setAutoSlug] = useState(true);
  const [categorySlug, setCategorySlug] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [brand, setBrand] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  // Dynamic sections
  const [specs, setSpecs] = useState<SpecRow[]>([]);
  const [variants, setVariants] = useState<VariantRow[]>([]);
  const [images, setImages] = useState<ImageRow[]>([]);

  // UI state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiSuggestingTags, setAiSuggestingTags] = useState(false);

  // Load reference data + product (if edit)
  useEffect(() => {
    setLoading(true);
    const promises: Promise<unknown>[] = [
      fetchCategories().then((res) => setCategories(res.results)),
      fetchTags().then((res) => setAllTags(res.results)),
      fetchAIStatus()
        .then(setAiStatus)
        .catch(() => {}),
    ];

    if (slug) {
      promises.push(
        fetchProduct(slug).then((p) => {
          setProductId(p.product_id);
          setName(p.name);
          setFormSlug(p.slug);
          setAutoSlug(false);
          setCategorySlug(p.category.slug);
          setSubcategory(p.subcategory ?? "");
          setBrand(p.brand);
          setPrice(p.price);
          setCurrency(p.currency);
          setShortDescription(p.short_description);
          setDescription(p.description);
          setSelectedTags(p.tags);
          setSpecs(p.specs.map((s) => ({ key: s.key, value: s.value })));
          setVariants(
            p.variants.map((v) => ({ name: v.name, color: v.color }))
          );
          setImages(
            p.images.map((img) => ({
              url: img.url,
              alt: img.alt,
              variant: img.variant,
            }))
          );
        })
      );
    }

    Promise.all(promises)
      .catch((err) => setError(err.message ?? "Failed to load data"))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleNameChange = (value: string) => {
    setName(value);
    if (autoSlug) setFormSlug(slugify(value));
  };

  // Tag input
  const addTag = (tag: string) => {
    const t = tag.trim();
    if (t && !selectedTags.includes(t)) {
      setSelectedTags([...selectedTags, t]);
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setSelectedTags(selectedTags.filter((t) => t !== tag));
  };

  // Dynamic section helpers
  const addSpec = () => setSpecs([...specs, { key: "", value: "" }]);
  const removeSpec = (i: number) => setSpecs(specs.filter((_, idx) => idx !== i));
  const updateSpec = (i: number, field: keyof SpecRow, value: string) => {
    const next = [...specs];
    next[i] = { ...next[i]!, [field]: value };
    setSpecs(next);
  };

  const addVariant = () => setVariants([...variants, { name: "", color: "#000000" }]);
  const removeVariant = (i: number) => setVariants(variants.filter((_, idx) => idx !== i));
  const updateVariant = (i: number, field: keyof VariantRow, value: string) => {
    const next = [...variants];
    next[i] = { ...next[i]!, [field]: value };
    setVariants(next);
  };

  const addImage = () => setImages([...images, { url: "", alt: "", variant: null }]);
  const removeImage = (i: number) => setImages(images.filter((_, idx) => idx !== i));
  const updateImage = (i: number, field: keyof ImageRow, value: string | number | null) => {
    const next = [...images];
    next[i] = { ...next[i]!, [field]: value };
    setImages(next);
  };

  // AI actions
  const handleGenerateDescription = async () => {
    setAiGenerating(true);
    try {
      const specsObj: Record<string, string> = {};
      for (const s of specs) {
        if (s.key) specsObj[s.key] = s.value;
      }
      const res = await generateDescription({
        name,
        brand,
        category: categorySlug,
        specs: specsObj,
        tags: selectedTags,
      });
      setShortDescription(res.short_description);
      setDescription(res.description);
    } catch {
      setError("AI description generation failed. Check Ollama status.");
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSuggestTags = async () => {
    setAiSuggestingTags(true);
    try {
      const res = await suggestTags({
        name,
        brand,
        category: categorySlug,
        description,
      });
      // Merge suggested tags with existing
      const merged = new Set([...selectedTags, ...res.tags]);
      setSelectedTags(Array.from(merged));
    } catch {
      setError("AI tag suggestion failed. Check Ollama status.");
    } finally {
      setAiSuggestingTags(false);
    }
  };

  // Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload: ProductWriteData = {
      product_id: productId,
      name,
      slug: formSlug,
      category: categorySlug,
      brand,
      price,
      currency,
      short_description: shortDescription,
      description,
      subcategory,
      tags: selectedTags,
      specs: specs.filter((s) => s.key),
      variants: variants.filter((v) => v.name),
      images: images.filter((img) => img.url),
    };

    const action = isEdit
      ? updateProduct(slug!, payload)
      : createProduct(payload);

    action
      .then(() => navigate("/admin/products"))
      .catch((err) => {
        const data = err.response?.data;
        if (data && typeof data === "object") {
          const messages = Object.entries(data)
            .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
            .join("; ");
          setError(messages);
        } else {
          setError(err.message ?? "Save failed");
        }
        setSaving(false);
      });
  };

  if (loading) return <LoadingSpinner />;

  // Filtered tag suggestions (exclude already selected)
  const tagSuggestions = allTags.filter(
    (t) =>
      !selectedTags.includes(t.name) &&
      t.name.toLowerCase().includes(tagInput.toLowerCase())
  );

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        {isEdit ? "Edit Product" : "New Product"}
      </h1>

      {error && (
        <div className="mb-4">
          <ErrorMessage message={error} onRetry={() => setError(null)} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic fields */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Basic Info</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Product ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                placeholder="gc-005"
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Brand <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Slug
            </label>
            <input
              type="text"
              value={formSlug}
              onChange={(e) => {
                setFormSlug(e.target.value);
                setAutoSlug(false);
              }}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            {!isEdit && autoSlug && (
              <p className="mt-1 text-xs text-gray-400">
                Auto-generated from name
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Select...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subcategory
              </label>
              <input
                type="text"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                placeholder="Optional"
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Descriptions */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Descriptions
            </h2>
            {aiStatus.enabled && aiStatus.reachable && (
              <button
                type="button"
                onClick={handleGenerateDescription}
                disabled={aiGenerating || !name || !brand || !categorySlug}
                className="px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-md hover:bg-indigo-100 disabled:opacity-50 transition-colors"
              >
                {aiGenerating ? "Generating..." : "AI Generate"}
              </button>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Short Description
            </label>
            <textarea
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              rows={2}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Tags */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Tags</h2>
            {aiStatus.enabled && aiStatus.reachable && (
              <button
                type="button"
                onClick={handleSuggestTags}
                disabled={aiSuggestingTags || !name || !brand || !categorySlug}
                className="px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-md hover:bg-indigo-100 disabled:opacity-50 transition-colors"
              >
                {aiSuggestingTags ? "Suggesting..." : "AI Suggest Tags"}
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2 min-h-[2rem]">
            {selectedTags.map((tag) => (
              <TagBadge key={tag} tag={tag} onRemove={() => removeTag(tag)} />
            ))}
          </div>

          <div className="relative">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTag(tagInput);
                }
              }}
              placeholder="Type a tag and press Enter..."
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            {tagInput && tagSuggestions.length > 0 && (
              <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg max-h-40 overflow-y-auto">
                {tagSuggestions.slice(0, 8).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => addTag(t.name)}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-indigo-50 transition-colors"
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Specs */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Specifications
          </h2>

          {specs.map((spec, i) => (
            <div key={i} className="flex gap-2 items-start">
              <input
                type="text"
                value={spec.key}
                onChange={(e) => updateSpec(i, "key", e.target.value)}
                placeholder="Key"
                className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              <input
                type="text"
                value={spec.value}
                onChange={(e) => updateSpec(i, "value", e.target.value)}
                placeholder="Value"
                className="flex-[2] border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => removeSpec(i)}
                className="px-2 py-2 text-red-500 hover:text-red-700 text-lg"
              >
                &times;
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={addSpec}
            className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
          >
            + Add Spec
          </button>
        </div>

        {/* Variants */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Variants</h2>

          {variants.map((v, i) => (
            <div key={i} className="flex gap-2 items-start">
              <input
                type="text"
                value={v.name}
                onChange={(e) => updateVariant(i, "name", e.target.value)}
                placeholder="Variant name"
                className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={v.color}
                  onChange={(e) => updateVariant(i, "color", e.target.value)}
                  className="w-10 h-10 border border-gray-300 rounded-md cursor-pointer p-0.5"
                />
                <span className="text-xs text-gray-400 font-mono w-16">
                  {v.color}
                </span>
              </div>
              <button
                type="button"
                onClick={() => removeVariant(i)}
                className="px-2 py-2 text-red-500 hover:text-red-700 text-lg"
              >
                &times;
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={addVariant}
            className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
          >
            + Add Variant
          </button>
        </div>

        {/* Images */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Images</h2>

          {images.map((img, i) => (
            <div key={i} className="flex gap-2 items-start">
              <input
                type="text"
                value={img.url}
                onChange={(e) => updateImage(i, "url", e.target.value)}
                placeholder="Image URL"
                className="flex-[2] border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              <input
                type="text"
                value={img.alt}
                onChange={(e) => updateImage(i, "alt", e.target.value)}
                placeholder="Alt text"
                className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              <select
                value={img.variant ?? ""}
                onChange={(e) =>
                  updateImage(
                    i,
                    "variant",
                    e.target.value ? Number(e.target.value) : null
                  )
                }
                className="w-36 border border-gray-300 rounded-md px-2 py-2 text-sm bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">No variant</option>
                {variants.map((v, vi) => (
                  <option key={vi} value={vi}>
                    {v.name || `Variant ${vi + 1}`}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="px-2 py-2 text-red-500 hover:text-red-700 text-lg"
              >
                &times;
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={addImage}
            className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
          >
            + Add Image
          </button>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            {saving ? "Saving..." : isEdit ? "Update Product" : "Create Product"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/products")}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
