import { MAX_QUANTITY, type CartItem, type Customer } from "../../features/shop/domain/shop";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCustomer(value: unknown): value is Customer {
  if (!isRecord(value)) return false;
  return ["name", "email", "address", "city", "postalCode"].every(
    (key) => typeof value[key] === "string" && value[key].trim().length > 0 && value[key].length <= 200,
  ) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value.email).trim());
}

function isCart(value: unknown): value is CartItem[] {
  return Array.isArray(value) && value.length > 0 && value.length <= 50 &&
    value.every((item: unknown) => isRecord(item) &&
      typeof item.productId === "string" && /^[a-z0-9-]{1,80}$/.test(item.productId) &&
      typeof item.quantity === "number" && Number.isInteger(item.quantity) &&
      item.quantity >= 1 && item.quantity <= MAX_QUANTITY) &&
    new Set(value.map((item: CartItem) => item.productId)).size === value.length;
}

export function isOrderRequest(value: unknown): value is { customer: Customer; items: CartItem[] } {
  return isRecord(value) && isCustomer(value.customer) && isCart(value.items);
}
