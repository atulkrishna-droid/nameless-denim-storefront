interface PriceProps {
  amount: number | null;
  originalAmount?: number | null;
}

const formatter = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const formatPrice = (amount: number) => formatter.format(amount);

export function Price({ amount, originalAmount = null }: PriceProps) {
  if (amount === null) return <span className="product-price product-price--pending">Price unavailable</span>;
  return (
    <span className="product-price">
      <span>{formatPrice(amount)}</span>
      {originalAmount !== null && originalAmount > amount && <del>{formatPrice(originalAmount)}</del>}
    </span>
  );
}
