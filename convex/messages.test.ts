import { describe, expect, it } from "vitest"

import { api, internal } from "./_generated/api"
import { setupTest, type TestCtx } from "./test.setup"

const ALICE = "user_alice"
const BOB = "user_bob"

async function seedChat(t: TestCtx, owner = ALICE) {
  const as = t.withIdentity({ subject: owner })
  const chatId = await as.mutation(api.chats.create, {})
  return { as, chatId, owner }
}

describe("messages", () => {
  it("lists messages in insertion order for the owner", async () => {
    const t = setupTest()
    const { as, chatId, owner } = await seedChat(t)

    await as.mutation(internal.messages.insertUser, {
      userId: owner,
      chatId,
      text: "first",
    })
    await as.mutation(internal.messages.insertAssistant, {
      userId: owner,
      chatId,
      text: "second",
    })

    const messages = await as.query(api.messages.listByChat, { chatId })
    expect(messages.map((message) => message.text)).toEqual(["first", "second"])
  })

  it("returns an empty list for another user's chat", async () => {
    const t = setupTest()
    const { chatId } = await seedChat(t)

    expect(
      await t
        .withIdentity({ subject: BOB })
        .query(api.messages.listByChat, { chatId })
    ).toEqual([])
  })

  it("rejects inserting into another user's chat", async () => {
    const t = setupTest()
    const { chatId } = await seedChat(t)

    await expect(
      t.withIdentity({ subject: BOB }).mutation(internal.messages.insertUser, {
        userId: BOB,
        chatId,
        text: "sneaky",
      })
    ).rejects.toThrow()
  })

  it("truncates everything from the given message onwards", async () => {
    const t = setupTest()
    const { as, chatId, owner } = await seedChat(t)

    const keep = await as.mutation(internal.messages.insertUser, {
      userId: owner,
      chatId,
      text: "keep",
    })
    const drop = await as.mutation(internal.messages.insertAssistant, {
      userId: owner,
      chatId,
      text: "drop",
    })

    await as.mutation(internal.messages.truncateAfter, {
      userId: owner,
      chatId,
      messageId: drop,
    })

    const messages = await as.query(api.messages.listByChat, { chatId })
    expect(messages.map((message) => message._id)).toEqual([keep])
  })

  it("refuses to update a message that belongs to a different chat", async () => {
    const t = setupTest()
    const { as, chatId, owner } = await seedChat(t)
    const otherChatId = await as.mutation(api.chats.create, {})

    const messageId = await as.mutation(internal.messages.insertAssistant, {
      userId: owner,
      chatId,
      text: "original",
    })

    await expect(
      as.mutation(internal.messages.updateAssistant, {
        userId: owner,
        chatId: otherChatId,
        messageId,
        text: "hijacked",
      })
    ).rejects.toThrow()
  })

  it("finds messages through the search index", async () => {
    const t = setupTest()
    const { as, chatId, owner } = await seedChat(t)

    await as.mutation(internal.messages.insertUser, {
      userId: owner,
      chatId,
      text: "the quick brown fox",
    })

    const hits = await as.query(api.messages.search, { query: "quick" })
    expect(hits.map((hit) => hit.text)).toEqual(["the quick brown fox"])
  })
})
