export type Product = {
  id: number; slug: string; name: string; enName: string; category: string;
  price: number; originalPrice: number | null; image: string; stock: number;
  description: string; descriptionEn?: string; variants: string[];
  sourceUrl?: string; isSample: boolean; active: boolean;
};
export type User = { userId: string; email: string; displayName: string; provider?: 'chatgpt' | 'telegram' };
export type CartItem = { productId: number; quantity: number; variant: string };
export type Coupon = { code: string; type: "percent" | "fixed"; value: number; minSpend: number; active: boolean };
export type Settings = {
  brand: string; phone: string; telegram: string; facebook: string;
  freeShippingThreshold: number; deliveryFee: number;
  heroTitle: string; heroSubtitle: string; announcement: string; sampleMode: true;
};
export type Customer = { name: string; phone: string; address: string; city: string; note: string };
export type Address = Customer & { id: string; isDefault: boolean };
export type OrderStatus = "pending" | "confirmed" | "shipping" | "completed" | "cancelled";
export type Order = {
  id: string; number: string; userId: string; status: OrderStatus;
  paymentStatus: "unpaid"; paymentMethod: "cod"; isTest: true;
  items: (CartItem & { name: string; image: string; price: number })[];
  customer: Customer; coupon: string | null;
  subtotal: number; discount: number; deliveryFee: number; total: number;
  createdAt: string; updatedAt: string;
};
