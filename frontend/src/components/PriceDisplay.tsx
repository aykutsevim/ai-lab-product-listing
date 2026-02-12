interface PriceDisplayProps {
  price: string;
  currency?: string;
  className?: string;
}

const currencySymbols: Record<string, string> = {
  USD: "$",
  EUR: "\u20AC",
  GBP: "\u00A3",
};

export default function PriceDisplay({
  price,
  currency = "USD",
  className = "",
}: PriceDisplayProps) {
  const symbol = currencySymbols[currency] ?? currency + " ";
  const formatted = parseFloat(price).toFixed(2);

  return (
    <span className={`font-bold text-gray-900 ${className}`}>
      {symbol}
      {formatted}
    </span>
  );
}
