import { describe, expect, it } from "vitest"

import { api, internal } from "./_generated/api"
import { CHAT_TITLE_MAX } from "./lib/constants"
import { setupTest } from "./test.setup"

const ALICE = { subject: "user_alice" }
const BOB = { subject: "user_bob" }

describe("chats", () => {
  it("lists only the caller's chats", async () => {
    const t = setupTest()
    await t.withIdentity(ALICE).mutation(api.chats.create, {})
    await t.withIdentity(BOB).mutation(api.chats.create, {})

    expect(await t.withIdentity(ALICE).query(api.chats.list, {})).toHaveLength(
      1
    )
    expect(await t.withIdentity(BOB).query(api.chats.list, {})).toHaveLength(1)
    expect(await t.query(api.chats.list, {})).toHaveLength(0)
  })

  it("hides other users' chats behind a null result", async () => {
    const t = setupTest()
    const chatId = await t
      .withIdentity(ALICE)
      .mutation(api.chats.create, { title: "Mine" })

    expect(
      await t.withIdentity(BOB).query(api.chats.get, { chatId })
    ).toBeNull()
    expect(
      await t.withIdentity(ALICE).query(api.chats.get, { chatId })
    ).toMatchObject({
      title: "Mine",
    })
  })

  it("truncates long titles", async () => {
    const t = setupTest()
    const chatId = await t.withIdentity(ALICE).mutation(api.chats.create, {
      title: "x".repeat(CHAT_TITLE_MAX + 50),
    })

    const chat = await t.withIdentity(ALICE).query(api.chats.get, { chatId })
    expect(chat?.title).toHaveLength(CHAT_TITLE_MAX)
  })

  it("refuses to delete another user's chat", async () => {
    const t = setupTest()
    const chatId = await t.withIdentity(ALICE).mutation(api.chats.create, {})

    await expect(
      t.withIdentity(BOB).mutation(api.chats.remove, { chatId })
    ).rejects.toThrow()
  })

  it("cascades message deletion when a chat is removed", async () => {
    const t = setupTest()
    const asAlice = t.withIdentity(ALICE)
    const chatId = await asAlice.mutation(api.chats.create, {})
    await asAlice.mutation(internal.messages.insertUser, {
      userId: ALICE.subject,
      chatId,
      text: "hello",
    })

    await asAlice.mutation(api.chats.remove, { chatId })

    const remaining = await t.run(async (ctx) =>
      ctx.db.query("messages").collect()
    )
    expect(remaining).toHaveLength(0)
  })

  it("requires authentication to create a chat", async () => {
    const t = setupTest()
    await expect(t.mutation(api.chats.create, {})).rejects.toThrow()
  })
})
