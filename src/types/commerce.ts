export interface CartLine {
  key: string;
  productId: string;
  productSlug: string;
  productName: string;
  selectedSize: number;
  variantId: string;
  sku: string | null;
  unitPriceInr: number;
  quantity: number;
  imageSrc: string | null;
  imageAlt: string;
  availability: 'in-stock' | 'presentation-only';
}

export interface CartState {
  lines: CartLine[];
  notice: string | null;
}

export interface CheckoutDetails {
  email: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
}
