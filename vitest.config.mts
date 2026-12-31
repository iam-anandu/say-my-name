import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": path("./src"),
      // "server-only" throws outside a server bundle, so tests use its empty build.
      "server-only": path("./node_modules/server-only/empty.js"),
    },
  },
  test: { include: ["tests/**/*.test.ts"] },
});
