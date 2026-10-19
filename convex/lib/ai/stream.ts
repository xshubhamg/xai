import type { Id } from "../../_generated/dataModel"
import { STREAM_WRITE_THROTTLE_MS } from "../constants"

/** Persistence hooks passed in by the action so this module stays free of Convex APIs. */
export type AssistantWriters = {
  insert: (args: {
    userId: string
    chatId: Id<"chats">
    text: string
  }) => Promise<Id<"messages">>
  update: (args: {
    userId: string
    chatId: Id<"chats">
    messageId: Id<"messages">
    text: string
  }) => Promise<unknown>
}

/** Minimal structural view of an AI SDK stream result. */
export type TextStreamResult = { textStream: AsyncIterable<string> }

/**
 * Creates an empty assistant message and fills it in as text streams, throttling
 * database writes so long responses do not hammer Convex. Returns the full text.
 */
export async function streamAssistantReply({
  writers,
  userId,
  chatId,
  result,
}: {
  writers: AssistantWriters
  userId: string
  chatId: Id<"chats">
  result: TextStreamResult
}): Promise<string> {
  const messageId = await writers.insert({ userId, chatId, text: "" })

  let fullText = ""
  let lastWrite = Date.now()

  for await (const chunk of result.textStream) {
    fullText += chunk
    const now = Date.now()
    if (now - lastWrite > STREAM_WRITE_THROTTLE_MS) {
      await writers.update({ userId, chatId, messageId, text: fullText })
      lastWrite = now
    }
  }

  await writers.update({ userId, chatId, messageId, text: fullText })
  return fullText
}
