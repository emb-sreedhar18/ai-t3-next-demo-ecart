/** @jest-environment node */
import { randomUUID } from "node:crypto";
import { MongoClient, type Db } from "mongodb";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { createApp } from "../../../server/app";
import { catalog } from "../../../server/catalog";
import { ensureIndexes, type StoredOrder } from "../../../server/db";

let mongo: MongoMemoryServer | undefined;
let client: MongoClient;
let db: Db;
let app: ReturnType<typeof createApp>;
const customer = { name: " Demo Customer ", email: "demo@example.com", address: "123 Sample Street", city: "Sample City", postalCode: "12345" };

beforeAll(async () => {
  if (!process.env.TEST_MONGODB_URI) mongo = await MongoMemoryServer.create();
  client = new MongoClient(process.env.TEST_MONGODB_URI || mongo!.getUri());
  await client.connect();
  db = client.db(`shop_test_${randomUUID().replaceAll("-", "")}`);
  await ensureIndexes(db);
  await db.collection("products").insertMany(catalog);
  app = createApp(db);
}, 180000);

afterAll(async () => {
  if (db) await db.dropDatabase();
  if (client) await client.close();
  await mongo?.stop();
});

it("lists persisted products without MongoDB internals and reports health", async () => {
  const response = await request(app).get("/api/shop/products").expect(200);
  expect(response.body.products).toHaveLength(catalog.length);
  expect(response.body.products[0]).not.toHaveProperty("_id");
  await request(app).get("/api/shop/health").expect(200, { status: "ok" });
});

it("persists an order using database prices, ignoring client-supplied totals", async () => {
  const response = await request(app).post("/api/shop/orders").send({
    customer, items: [{ productId: "go-bottle", quantity: 2, price: 1 }], total: 1,
  }).expect(201);
  expect(response.body.order).toMatchObject({ subtotal: 6400, shipping: 500, total: 6900, status: "confirmed" });
  const stored = await db.collection<StoredOrder>("orders").findOne({ "customer.name": "Demo Customer" });
  expect(stored).toMatchObject({
    customer: { name: "Demo Customer", email: "demo@example.com" },
    items: [{ productId: "go-bottle", quantity: 2, name: "On-the-Go Bottle", unitPrice: 3200 }],
    total: 6900, createdAt: expect.any(Date),
  });
  expect(response.body.order.id).toBe(stored!._id.toHexString());
  expect(response.body.order).not.toHaveProperty("customer");
});

it("waives shipping at the exact $100 boundary", async () => {
  const response = await request(app).post("/api/shop/orders").send({
    customer, items: [{ productId: "go-bottle", quantity: 1 }, { productId: "daily-pack", quantity: 1 }],
  }).expect(201);
  expect(response.body.order).toMatchObject({ subtotal: 10000, shipping: 0, total: 10000 });
});

it("deduplicates concurrent and later retries with the same idempotency key", async () => {
  const key = randomUUID();
  const body = { customer, items: [{ productId: "go-bottle", quantity: 1 }] };
  const responses = await Promise.all(Array.from({ length: 5 }, () =>
    request(app).post("/api/shop/orders").set("Idempotency-Key", key).send(body),
  ));
  expect(responses.every((response) => response.status === 201)).toBe(true);
  expect(new Set(responses.map((response) => response.body.order.id)).size).toBe(1);
  expect(await db.collection<StoredOrder>("orders").countDocuments({ idempotencyKey: key })).toBe(1);

  const retry = await request(app).post("/api/shop/orders").set("Idempotency-Key", key).send(body).expect(201);
  expect(retry.body.order).toEqual(responses[0].body.order);
  await request(app).post("/api/shop/orders").set("Idempotency-Key", key)
    .send({ customer, items: [{ productId: "go-bottle", quantity: 2 }] }).expect(409);
  expect(await db.collection<StoredOrder>("orders").countDocuments({ idempotencyKey: key })).toBe(1);
});

it("replays the original order even after catalog prices change", async () => {
  const key = randomUUID();
  const body = { customer, items: [{ productId: "go-bottle", quantity: 1 }] };
  const first = await request(app).post("/api/shop/orders").set("Idempotency-Key", key).send(body).expect(201);
  await db.collection("products").updateOne({ id: "go-bottle" }, { $set: { price: 9999 } });
  try {
    const retry = await request(app).post("/api/shop/orders").set("Idempotency-Key", key).send(body).expect(201);
    expect(retry.body.order).toEqual(first.body.order);
  } finally {
    await db.collection("products").updateOne({ id: "go-bottle" }, { $set: { price: 3200 } });
  }
});

it("creates only one order when different requests concurrently reuse a key", async () => {
  const key = randomUUID();
  const responses = await Promise.all([1, 2].map((quantity) =>
    request(app).post("/api/shop/orders").set("Idempotency-Key", key)
      .send({ customer, items: [{ productId: "go-bottle", quantity }] }),
  ));
  expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
  expect(await db.collection<StoredOrder>("orders").countDocuments({ idempotencyKey: key })).toBe(1);
});

it("rejects malformed idempotency keys and invalid stored prices", async () => {
  const body = { customer, items: [{ productId: "go-bottle", quantity: 1 }] };
  await request(app).post("/api/shop/orders").set("Idempotency-Key", "invalid key").send(body).expect(400);

  await db.collection("products").updateOne({ id: "go-bottle" }, { $set: { price: "invalid" } });
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  const before = await db.collection("orders").countDocuments();
  try {
    await request(app).post("/api/shop/orders").send(body).expect(503);
    expect(await db.collection("orders").countDocuments()).toBe(before);
  } finally {
    await db.collection("products").updateOne({ id: "go-bottle" }, { $set: { price: 3200 } });
    log.mockRestore();
  }
});

it.each([
  [],
  [{ productId: "unknown", quantity: 1 }],
  [{ productId: "go-bottle", quantity: 0 }],
  [{ productId: "go-bottle", quantity: -1 }],
  [{ productId: "go-bottle", quantity: 1.5 }],
  [{ productId: "go-bottle", quantity: "2" }],
  [{ productId: "go-bottle", quantity: 11 }],
  [{ productId: "go-bottle", quantity: 1 }, { productId: "go-bottle", quantity: 1 }],
  [{ productId: { $ne: null }, quantity: 1 }],
].map((items) => ({ items })))("rejects invalid carts without writing an order: %j", async ({ items }) => {
  const before = await db.collection("orders").countDocuments();
  await request(app).post("/api/shop/orders").send({ customer, items }).expect(400);
  expect(await db.collection("orders").countDocuments()).toBe(before);
});

it.each([{ ...customer, email: "invalid" }, { ...customer, address: " " }, { ...customer, name: "a".repeat(201) }, null])(
  "rejects invalid contact/shipping details: %j", async (invalidCustomer) => {
    await request(app).post("/api/shop/orders").send({
      customer: invalidCustomer, items: [{ productId: "go-bottle", quantity: 1 }],
    }).expect(400);
  },
);

it("returns JSON errors for malformed/oversized bodies and unknown endpoints", async () => {
  await request(app).post("/api/shop/orders").set("Content-Type", "application/json").send("{").expect(400, { error: "Request body must be valid JSON." });
  await request(app).post("/api/shop/orders").send({ data: "x".repeat(17000) }).expect(413);
  await request(app).get("/api/shop/missing").expect(404, { error: "Endpoint not found." });
});

it("reports database failures without returning a successful order", async () => {
  const unavailable = new MongoClient(mongo?.getUri() || process.env.TEST_MONGODB_URI!);
  await unavailable.connect();
  const brokenApp = createApp(unavailable.db(db.databaseName));
  await unavailable.close();
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  try {
    await request(brokenApp).post("/api/shop/orders").send({
      customer, items: [{ productId: "go-bottle", quantity: 1 }],
    }).expect(503, { error: "The shop is temporarily unavailable. Please try again." });
    expect(log).toHaveBeenCalled();
  } finally { log.mockRestore(); }
});
