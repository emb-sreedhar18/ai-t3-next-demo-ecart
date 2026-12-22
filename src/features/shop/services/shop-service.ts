import { isProduct, type CartItem, type Customer, type OrderReceipt, type Product } from "../domain/shop";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isReceipt(value: unknown): value is OrderReceipt {
  return isRecord(value) && typeof value.id === "string" && value.id.length > 0 &&
    typeof value.subtotal === "number" && Number.isSafeInteger(value.subtotal) && value.subtotal >= 0 &&
    typeof value.shipping === "number" && Number.isSafeInteger(value.shipping) && value.shipping >= 0 &&
    typeof value.total === "number" && Number.isSafeInteger(value.total) && value.total === value.subtotal + value.shipping &&
    value.status === "confirmed";
}

export class OrderConflictError extends Error {}

export async function fetchProducts(signal: AbortSignal): Promise<Product[]> {
  const response = await fetch("/api/shop/products", { signal });
  if (!response.ok) throw new Error("Could not load the collection. Please try again.");
  let data: unknown;
  try { data = await response.json(); }
  catch { throw new Error("The collection data is invalid. Please try again."); }
  if (!isRecord(data) || !Array.isArray(data.products) || !data.products.every(isProduct) ||
    new Set(data.products.map((product) => product.id)).size !== data.products.length) {
    throw new Error("The collection data is invalid. Please try again.");
  }
  return data.products;
}

export async function submitOrder(customer: Customer, items: CartItem[], idempotencyKey: string): Promise<OrderReceipt> {
  const response = await fetch("/api/shop/orders", {
    method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
    body: JSON.stringify({ customer, items }),
  });
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error("Could not confirm your order. Please retry with the same details.");
  }
  if (response.status === 409) {
    throw new OrderConflictError(isRecord(data) && typeof data.error === "string" ? data.error : "This checkout conflicts with a previous order.");
  }
  if (!response.ok) {
    throw new Error(isRecord(data) && typeof data.error === "string" ? data.error : "We couldn't place your order. Please try again.");
  }
  if (!isRecord(data) || !isReceipt(data.order)) {
    throw new Error("Could not confirm your order. Please retry with the same details.");
  }
  return data.order;
}
