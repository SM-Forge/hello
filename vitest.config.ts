import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      provider: "v8",
      include: ["src/**"],
      exclude: ["src/main.ts", "src/migrate.ts", "src/db.ts"],
      reporter: ["text", "json-summary", "lcov"],
    },
  },
});
