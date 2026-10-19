import { describe, expect, it } from "vitest"

import { DEFAULT_MODEL_ID, DEFAULT_PERSONALITY } from "../constants"
import { buildSystemMessage, resolveModelId } from "./prompt"

describe("buildSystemMessage", () => {
  it("combines the system prompt with the personality", () => {
    const message = buildSystemMessage({
      systemPrompt: "Be concise.",
      personality: DEFAULT_PERSONALITY,
      modelId: DEFAULT_MODEL_ID,
    })

    expect(message).toContain("Be concise.")
    expect(message).toContain(DEFAULT_PERSONALITY)
  })
})

describe("resolveModelId", () => {
  it("prefers the per-chat model", () => {
    expect(resolveModelId("chat/model", "user/model")).toBe("chat/model")
  })

  it("falls back to the user default", () => {
    expect(resolveModelId(undefined, "user/model")).toBe("user/model")
  })

  it("falls back to the app default", () => {
    expect(resolveModelId(undefined, undefined)).toBe(DEFAULT_MODEL_ID)
  })
})
