import { defineConfig } from "drizzle-kit";

// Only used to write migration files; scripts/migrate.mjs applies them.
export default defineConfig({ dialect: "postgresql", schema: "./lib/db/schema.ts", out: "./drizzle" });
