import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts", "observability/collector/test/**/*.test.ts", "bench/test/**/*.test.ts"],
    environment: "node",
  },
});
