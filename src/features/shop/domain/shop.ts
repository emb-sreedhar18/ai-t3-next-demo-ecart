export const categories = ["All", "Electronics", "Home & Living", "Accessories", "Footwear"] as const;
export type Category = Exclude<(typeof categories)[number], "All">;
export type ProductKind = "headphones" | "backpack" | "lamp" | "sneakers" | "watch" | "chair" | "bottle" | "keyboard";
const productKinds: readonly string[] = ["headphones", "backpack", "lamp", "sneakers", "watch", "chair", "bottle", "keyboard"];

export interface Product {
  id: string;
  name: string;
  category: Category;
  description: string;
  price: number;
  kind: ProductKind;
  color: string;
  background: string;
  badge?: string;
}

export function isProduct(value: unknown): value is Product {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const product = value as Record<string, unknown>;
  return typeof product.id === "string" && /^[a-z0-9-]{1,80}$/.test(product.id) &&
    typeof product.name === "string" &&
    typeof product.category === "string" && categories.some((category) => category !== "All" && category === product.category) &&
    typeof product.description === "string" &&
    typeof product.price === "number" && Number.isSafeInteger(product.price) && product.price >= 0 &&
    typeof product.kind === "string" && productKinds.includes(product.kind) &&
    typeof product.color === "string" && typeof product.background === "string" &&
    (product.badge === undefined || typeof product.badge === "string");
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface Customer {
  name: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
}

export interface OrderLine extends CartItem {
  name: string;
  unitPrice: number;
}

export interface OrderReceipt {
  id: string;
  subtotal: number;
  shipping: number;
  total: number;
  status: "confirmed";
}

export const MAX_QUANTITY = 10;

export function shippingFor(subtotal: number) {
  return subtotal >= 10000 || subtotal === 0 ? 0 : 500;
}

export function money(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}
