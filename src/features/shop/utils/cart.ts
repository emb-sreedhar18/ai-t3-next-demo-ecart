import { MAX_QUANTITY, type CartItem, type Product } from "../domain/shop";

export const CART_KEY = "everyday-bag";
export const COMPLETED_CART_KEY = "everyday-completed-cart";
export const PENDING_ORDER_KEY = "everyday-pending-order";

export function parseCart(raw: string | null, products: Product[]): CartItem[] {
  const saved: unknown = JSON.parse(raw ?? "[]");
  if (!Array.isArray(saved) || !saved.every((item: unknown): item is CartItem =>
    typeof item === "object" && item !== null && "productId" in item && "quantity" in item &&
    typeof item.productId === "string" && typeof item.quantity === "number" &&
    Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= MAX_QUANTITY,
  )) throw new Error("Invalid saved bag");
  if (new Set(saved.map((item) => item.productId)).size !== saved.length ||
    saved.some((item) => !products.some((product) => product.id === item.productId))) throw new Error("Saved products are unavailable");
  return saved;
}

export function sameCart(first: CartItem[], second: CartItem[]) {
  return first.length === second.length &&
    first.every((item, index) => item.productId === second[index].productId && item.quantity === second[index].quantity);
}
