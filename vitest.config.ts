import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [react()],
  // Resolve the `@/*` alias from tsconfig.json natively.
  resolve: { tsconfigPaths: true },
  test: {
    // Backend/integration tests run in Node; component tests opt into jsdom with a
    // `// @vitest-environment jsdom` directive at the top of the file.
    environment: "node",
    include: ["**/*.test.{ts,tsx}"],
    exclude: [
      "node_modules/**",
      ".next/**",
      "e2e/**",
      "convex/_generated/**",
      "convex/betterAuth/**",
    ],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      reportsDirectory: "./coverage",
      include: ["convex/lib/**/*.ts"],
      // Network/env-bound modules are exercised indirectly, not unit-tested.
      exclude: ["convex/lib/ai/client.ts", "convex/lib/ai/title.ts"],
      thresholds: {
        statements: 70,
        branches: 65,
        functions: 70,
        lines: 70,
      },
    },
  },
})
