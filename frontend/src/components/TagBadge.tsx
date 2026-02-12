interface TagBadgeProps {
  tag: string;
  size?: "sm" | "md";
  onRemove?: () => void;
}

export default function TagBadge({
  tag,
  size = "md",
  onRemove,
}: TagBadgeProps) {
  const sizeClasses =
    size === "sm" ? "text-xs px-1.5 py-0.5" : "text-sm px-2.5 py-1";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-indigo-50 text-indigo-700 font-medium ${sizeClasses}`}
    >
      {tag}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="hover:text-indigo-900 transition-colors"
        >
          &times;
        </button>
      )}
    </span>
  );
}
