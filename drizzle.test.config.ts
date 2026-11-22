import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/database/schema.ts",
  out: "./migrations",
  dbCredentials: {
    url: process.env.TEST_DATABASE_URL ?? "postgresql://nest:nest@localhost:55432/nest_test",
  },
});
