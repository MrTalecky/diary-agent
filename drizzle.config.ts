import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./db.ts",
  out: "./drizzle",
  dialect: "sqlite",
  dbCredentials: {
    url: "./data/diary.db",
  },
});
