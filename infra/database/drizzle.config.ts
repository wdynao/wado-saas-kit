import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./infra/database/schema.ts",
  out: "./infra/database/migrations",
  dialect: "sqlite",
  driver: "d1-http",
});
