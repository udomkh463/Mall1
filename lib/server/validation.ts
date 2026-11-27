import type { CartItem, Coupon, Customer, Product, Settings } from "./types";

export class ApiError extends Error {
  constructor(public status: number, message: string, public code = "INVALID_REQUEST") { super(message); }
}
export function textValue(value: unknown, label: string, max: number, required = true): string {
  if (value === undefined && !required) return "";
  if (typeof value !== "string") throw new ApiError(400, `${label} must be text.`);
  const result = value.trim();
  if ((required && !result) || result.length > max) throw new ApiError(400, `${label} must contain ${required ? "1" : "0"}–${max} characters.`);
  return result;
}
export function integerValue(value: unknown, label: string, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < min || value > max)
    throw new ApiError(400, `${label} must be a whole number between ${min} and ${max}.`);
  return value;
}
export function moneyCents(value: unknown, label = "Amount"): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100000)
    throw new ApiError(400, `${label} must be between $0 and $100,000.`);
  const cents = Math.round(value * 100);
  if (Math.abs(value * 100 - cents) > 0.00001) throw new ApiError(400, `${label} can have at most two decimal places.`);
  return cents;
}
export function cartItems(value: unknown, products: Product[], allowEmpty = true): CartItem[] {
  if (!Array.isArray(value) || value.length > 50 || (!allowEmpty && value.length === 0))
    throw new ApiError(400, "Choose 1–50 products for your order.");
  const byId = new Map(products.map(p => [p.id, p]));
  const merged = new Map<string, CartItem>();
  for (const candidate of value) {
    if (!candidate || typeof candidate !== "object") throw new ApiError(400, "Invalid cart item.");
    const productId = integerValue(candidate.productId, "Product ID", 1, Number.MAX_SAFE_INTEGER);
    const quantity = integerValue(candidate.quantity, "Quantity", 1, 99);
    const product = byId.get(productId);
    if (!product || !product.active) throw new ApiError(409, "One of these products is no longer available. Please update your cart.", "PRODUCT_UNAVAILABLE");
    const variant = candidate.variant === undefined ? product.variants[0] : textValue(candidate.variant, "Variant", 100);
    if (!product.variants.includes(variant)) throw new ApiError(400, "Choose an available product option.", "INVALID_VARIANT");
    const key = `${productId}:${variant}`;
    const existing = merged.get(key);
    const amount = quantity + (existing?.quantity || 0);
    if (amount > 99) throw new ApiError(400, "Maximum quantity is 99 per product option.");
    merged.set(key, { productId, quantity: amount, variant });
  }
  const items = [...merged.values()];
  for (const [productId, quantity] of aggregateStock(items)) {
    const product = byId.get(productId)!;
    if (quantity > product.stock) throw new ApiError(409, `${product.name}: only ${product.stock} available.`, "OUT_OF_STOCK");
  }
  return items;
}
export function aggregateStock(items: CartItem[]): Map<number, number> {
  const stock = new Map<number, number>();
  for (const item of items) stock.set(item.productId, (stock.get(item.productId) || 0) + item.quantity);
  return stock;
}
export function customerInput(value: unknown): Customer {
  if (!value || typeof value !== "object") throw new ApiError(400, "Please provide your delivery details.");
  const v = value as Record<string, unknown>;
  const phone = textValue(v.phone, "Phone", 30);
  if (!/^[+\d][\d\s()+.-]{6,28}$/.test(phone)) throw new ApiError(400, "Please enter a valid phone number.");
  return {name:textValue(v.name,"Name",100),phone,address:textValue(v.address,"Delivery address",500),city:textValue(v.city,"City / province",100),note:textValue(v.note,"Delivery note",500,false)};
}
export function calculateTotals(items: CartItem[], products: Product[], settings: Settings, coupon?: Coupon) {
  const byId = new Map(products.map(p => [p.id, p]));
  const subtotalCents = items.reduce((sum, item) => sum + moneyCents(byId.get(item.productId)!.price) * item.quantity, 0);
  let discountCents = 0;
  if (coupon) {
    if (!coupon.active) throw new ApiError(400, "This coupon is not active.", "INVALID_COUPON");
    if (subtotalCents < moneyCents(coupon.minSpend)) throw new ApiError(400, `This coupon requires a minimum order of $${coupon.minSpend.toFixed(2)}.`, "COUPON_MINIMUM");
    discountCents = coupon.type === "percent" ? Math.round(subtotalCents * coupon.value / 100) : moneyCents(coupon.value);
    discountCents = Math.min(discountCents, subtotalCents);
  }
  const deliveryFeeCents = subtotalCents >= moneyCents(settings.freeShippingThreshold) ? 0 : moneyCents(settings.deliveryFee);
  return {subtotal:subtotalCents/100,discount:discountCents/100,deliveryFee:deliveryFeeCents/100,total:(subtotalCents-discountCents+deliveryFeeCents)/100,totalCents:subtotalCents-discountCents+deliveryFeeCents};
}
export function safeImage(value: unknown): string {
  const image = textValue(value, "Image", 2000);
  if (/^\/(?!\/)[^\s<>]+$/.test(image)) return image;
  let url: URL;
  try { url = new URL(image); } catch { throw new ApiError(400, "Image must be a local image path or an HTTPS URL."); }
  if (url.protocol !== "https:" || url.username || url.password) throw new ApiError(400, "Image must use HTTPS.");
  return image;
}
