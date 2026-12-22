import { MongoServerError, type Db, type WithId } from "mongodb";
import { isProduct, shippingFor, type CartItem, type Customer, type OrderReceipt, type Product } from "../../features/shop/domain/shop";
import type { StoredOrder } from "../db";

type OrderResult = { kind: "success"; order: OrderReceipt } | { kind: "unavailable" } | { kind: "conflict" };

function replayOrder(stored: WithId<StoredOrder>, customer: Customer, items: CartItem[]): OrderResult {
  const sameCustomer = (Object.keys(stored.customer) as (keyof Customer)[])
    .every((field) => stored.customer[field] === customer[field].trim());
  const sameItems = stored.items.length === items.length &&
    stored.items.every((line) => items.some((item) => item.productId === line.productId && item.quantity === line.quantity));
  if (!sameCustomer || !sameItems) return { kind: "conflict" };
  return {
    kind: "success",
    order: { id: stored._id.toHexString(), subtotal: stored.subtotal, shipping: stored.shipping, total: stored.total, status: stored.status },
  };
}

export async function createOrder(db: Db, customer: Customer, items: CartItem[], idempotencyKey?: string): Promise<OrderResult> {
  const orders = db.collection<StoredOrder>("orders");
  if (idempotencyKey) {
    const stored = await orders.findOne({ idempotencyKey });
    if (stored) return replayOrder(stored, customer, items);
  }

  const products = await db.collection<Product>("products").find({
    id: { $in: items.map((item) => item.productId) },
  }).toArray();
  if (products.length !== items.length) return { kind: "unavailable" };
  if (!products.every(isProduct)) throw new Error("Invalid product data in catalog.");

  const byId = new Map(products.map((product) => [product.id, product]));
  const lines = items.map((item) => {
    const product = byId.get(item.productId)!;
    return { productId: product.id, quantity: item.quantity, name: product.name, unitPrice: product.price };
  });
  const subtotal = lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
  const shipping = shippingFor(subtotal);
  if (!Number.isSafeInteger(subtotal) || !Number.isSafeInteger(subtotal + shipping)) throw new Error("Invalid order total.");
  const order: StoredOrder = {
    customer: {
      name: customer.name.trim(), email: customer.email.trim(), address: customer.address.trim(),
      city: customer.city.trim(), postalCode: customer.postalCode.trim(),
    },
    items: lines, subtotal, shipping, total: subtotal + shipping, status: "confirmed", createdAt: new Date(),
    ...(idempotencyKey ? { idempotencyKey } : {}),
  };
  try {
    const result = await orders.insertOne(order);
    return { kind: "success", order: { id: result.insertedId.toHexString(), subtotal, shipping, total: order.total, status: order.status } };
  } catch (error) {
    if (idempotencyKey && error instanceof MongoServerError && error.code === 11000) {
      const stored = await orders.findOne({ idempotencyKey });
      if (stored) return replayOrder(stored, customer, items);
    }
    throw error;
  }
}
