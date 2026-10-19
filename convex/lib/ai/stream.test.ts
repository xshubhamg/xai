import { afterEach, describe, expect, it, vi } from "vitest"

import type { Id } from "../../_generated/dataModel"
import { streamAssistantReply } from "./stream"

const CHAT_ID = "chat_1" as Id<"chats">
const MESSAGE_ID = "message_1" as Id<"messages">

async function* chunks(...values: string[]) {
  for (const value of values) {
    yield value
  }
}

function writers() {
  const insert = vi.fn(async () => MESSAGE_ID)
  const written: string[] = []
  const update = vi.fn(async ({ text }: { text: string }) => {
    written.push(text)
  })
  return { insert, update, written }
}

afterEach(() => {
  vi.useRealTimers()
})

describe("streamAssistantReply", () => {
  it("inserts an empty assistant message first", async () => {
    const { insert, update } = writers()

    await streamAssistantReply({
      writers: { insert, update },
      userId: "user_1",
      chatId: CHAT_ID,
      result: { textStream: chunks("hi") },
    })

    expect(insert).toHaveBeenCalledWith({
      userId: "user_1",
      chatId: CHAT_ID,
      text: "",
    })
  })

  it("accumulates every chunk and writes the final text", async () => {
    const { insert, update, written } = writers()

    const full = await streamAssistantReply({
      writers: { insert, update },
      userId: "user_1",
      chatId: CHAT_ID,
      result: { textStream: chunks("Hello", ", ", "world") },
    })

    expect(full).toBe("Hello, world")
    expect(written.at(-1)).toBe("Hello, world")
  })

  it("throttles intermediate writes", async () => {
    vi.useFakeTimers()
    const { insert, update } = writers()

    async function* timedChunks() {
      yield "a"
      vi.advanceTimersByTime(500)
      yield "b"
    }

    await streamAssistantReply({
      writers: { insert, update },
      userId: "user_1",
      chatId: CHAT_ID,
      result: { textStream: timedChunks() },
    })

    // One throttled write after the delay, plus the final write.
    expect(update).toHaveBeenCalledTimes(2)
    expect(update).toHaveBeenLastCalledWith({
      userId: "user_1",
      chatId: CHAT_ID,
      messageId: MESSAGE_ID,
      text: "ab",
    })
  })
})
