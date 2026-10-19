import { describe, expect, it } from "vitest"

import { api } from "./_generated/api"
import {
  DEFAULT_MODEL_ID,
  DEFAULT_PERSONALITY,
  DEFAULT_SYSTEM_PROMPT,
} from "./lib/constants"
import { setupTest } from "./test.setup"

const ALICE = { subject: "user_alice" }
const BOB = { subject: "user_bob" }

describe("settings", () => {
  it("returns defaults before anything is saved", async () => {
    const t = setupTest()
    const settings = await t.withIdentity(ALICE).query(api.settings.get, {})

    expect(settings).toMatchObject({
      systemPrompt: DEFAULT_SYSTEM_PROMPT,
      personality: DEFAULT_PERSONALITY,
      modelId: DEFAULT_MODEL_ID,
    })
  })

  it("preserves fields the caller did not provide", async () => {
    const t = setupTest()
    const asAlice = t.withIdentity(ALICE)

    await asAlice.mutation(api.settings.upsert, {
      systemPrompt: "Custom prompt",
      personality: "Dry",
    })
    await asAlice.mutation(api.settings.upsert, { modelId: "new/model" })

    expect(await asAlice.query(api.settings.get, {})).toMatchObject({
      systemPrompt: "Custom prompt",
      personality: "Dry",
      modelId: "new/model",
    })
  })

  it("keeps each user's settings isolated", async () => {
    const t = setupTest()
    await t
      .withIdentity(ALICE)
      .mutation(api.settings.upsert, { systemPrompt: "Alice's prompt" })

    const bobSettings = await t.withIdentity(BOB).query(api.settings.get, {})
    expect(bobSettings?.systemPrompt).toBe(DEFAULT_SYSTEM_PROMPT)
  })

  it("requires authentication to write", async () => {
    const t = setupTest()
    await expect(
      t.mutation(api.settings.upsert, { modelId: "x" })
    ).rejects.toThrow()
  })
})
