import express, { type ErrorRequestHandler } from "express";
import type { Db } from "mongodb";
import { MAX_QUANTITY, type Product } from "../features/shop/domain/shop";
import { createOrder } from "./shop/order-service";
import { isOrderRequest, isRecord } from "./shop/order-validation";

export function createApp(db: Db) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/shop/health", async (_req, res) => {
    await db.command({ ping: 1 });
    res.json({ status: "ok" });
  });

  app.get("/api/shop/products", async (_req, res) => {
    const products = await db.collection<Product>("products").find({}, { projection: { _id: 0 } }).sort({ id: 1 }).toArray();
    res.json({ products });
  });

  app.post("/api/shop/orders", async (req, res) => {
    const body: unknown = req.body;
    if (!isOrderRequest(body)) {
      res.status(400).json({ error: `Provide valid contact and shipping details, and 1-${MAX_QUANTITY} units of each unique product.` });
      return;
    }

    const idempotencyKey = req.get("Idempotency-Key");
    if (idempotencyKey !== undefined && !/^[a-zA-Z0-9_-]{1,128}$/.test(idempotencyKey)) {
      res.status(400).json({ error: "Invalid idempotency key." });
      return;
    }
    const result = await createOrder(db, body.customer, body.items, idempotencyKey);
    if (result.kind === "unavailable") {
      res.status(400).json({ error: "One or more products are no longer available. Please refresh your bag." });
      return;
    }
    if (result.kind === "conflict") {
      res.status(409).json({ error: "This checkout may already be confirmed with different details. Retry the original details or start a new order after checking." });
      return;
    }
    res.status(201).json({ order: result.order });
  });

  app.use((_req, res) => {
    res.status(404).json({ error: "Endpoint not found." });
  });

  const handleError: ErrorRequestHandler = (error: unknown, _req, res, next) => {
    if (res.headersSent) { next(error); return; }
    if (isRecord(error) && error.type === "entity.parse.failed") {
      res.status(400).json({ error: "Request body must be valid JSON." });
      return;
    }
    if (isRecord(error) && error.type === "entity.too.large") {
      res.status(413).json({ error: "Request body is too large." });
      return;
    }
    console.error("Shop API request failed:", error instanceof Error ? error.message : "Unknown error");
    res.status(503).json({ error: "The shop is temporarily unavailable. Please try again." });
  };
  app.use(handleError);
  return app;
}
