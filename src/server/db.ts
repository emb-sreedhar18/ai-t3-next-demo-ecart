import { MongoClient, type Db } from "mongodb";
import type { Customer, OrderLine, OrderReceipt, Product } from "../features/shop/domain/shop";

export interface StoredOrder extends Omit<OrderReceipt, "id"> {
  customer: Customer;
  items: OrderLine[];
  createdAt: Date;
  idempotencyKey?: string;
}

export async function ensureIndexes(db: Db) {
  await db.collection<Product>("products").createIndex({ id: 1 }, { unique: true });
  await db.collection<StoredOrder>("orders").createIndex(
    { idempotencyKey: 1 },
    { unique: true, partialFilterExpression: { idempotencyKey: { $type: "string" } } },
  );
}

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required. Copy .env.example to .env and configure MongoDB.");
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB || "everyday_shop");
    await ensureIndexes(db);
    return { client, db };
  } catch (error) {
    await client.close();
    throw error;
  }
}
