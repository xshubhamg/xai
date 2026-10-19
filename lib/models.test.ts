import { describe, expect, it } from "vitest"

import { DEFAULT_MODEL_ID, MODEL_SUGGESTIONS } from "./models"

describe("models", () => {
  it("re-exports the backend's default model id", () => {
    expect(MODEL_SUGGESTIONS).toContain(DEFAULT_MODEL_ID)
  })

  it("lists each suggestion only once", () => {
    expect(new Set(MODEL_SUGGESTIONS).size).toBe(MODEL_SUGGESTIONS.length)
  })
})
