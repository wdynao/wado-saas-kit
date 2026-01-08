import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./app/infra/database/schema.ts",
  out: "./app/infra/database/migrations",
  dialect: "sqlite",
  driver: "d1-http",
});
