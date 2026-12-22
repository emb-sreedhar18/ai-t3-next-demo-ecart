import "dotenv/config";
import { catalog } from "./catalog";
import { connectDatabase } from "./db";
import type { Product } from "../features/shop/domain/shop";

async function seed() {
  const { client, db } = await connectDatabase();
  try {
    await db.collection<Product>("products").bulkWrite(catalog.map((product) => ({
      updateOne: { filter: { id: product.id }, update: { $setOnInsert: product }, upsert: true },
    })));
    console.log(`Catalog ready: ${catalog.length} products (existing products left unchanged).`);
  } finally {
    await client.close();
  }
}

seed().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
