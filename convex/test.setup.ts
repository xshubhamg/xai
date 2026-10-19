/// <reference types="vite/client" />
import { convexTest } from "convex-test"

import schema from "./schema"

/**
 * Lazy module map for `convex-test`.
 *
 * `_generated` must be included so `convex-test` can locate the module root and
 * resolve function references. The Better Auth component and the tests themselves
 * are excluded.
 */
const modules = import.meta.glob([
  "./**/*.*s",
  "!./**/*.test.ts",
  "!./test.setup.ts",
  "!./betterAuth/**",
])

/** Boots an in-memory Convex backend for a test. */
export function setupTest() {
  return convexTest(schema, modules)
}

export type TestCtx = ReturnType<typeof setupTest>
