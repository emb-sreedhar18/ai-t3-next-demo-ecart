import "dotenv/config";
import { createApp } from "./app";
import { connectDatabase } from "./db";

async function main() {
  const port = Number(process.env.API_PORT || 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("API_PORT must be a valid port.");
  const { client, db } = await connectDatabase();
  const server = createApp(db).listen(port, "127.0.0.1", () => {
    console.log(`Shop API ready at http://127.0.0.1:${port}`);
  });
  server.on("error", async (error) => {
    console.error("Shop API could not start:", error.message);
    await client.close();
    process.exitCode = 1;
  });
  for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.once(signal, () => {
      server.close(() => {
        void client.close().catch((error: unknown) => {
          console.error("MongoDB shutdown failed:", error);
          process.exitCode = 1;
        });
      });
    });
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
