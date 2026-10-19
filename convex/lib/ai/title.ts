import { generateText } from "ai"
import {
  CHAT_TITLE_MAX,
  CHAT_TITLE_OUTPUT_TOKENS,
  DEFAULT_CHAT_TITLE,
} from "../constants"
import type { OpenRouterClient } from "./client"

export type UpdateTitle = (title: string) => Promise<unknown>

/**
 * Generates a short title for a chat that still has the default title.
 *
 * Failures are swallowed on purpose: title generation must never break the reply
 * flow that is already streaming to the client.
 */
export async function maybeGenerateChatTitle({
  client,
  modelId,
  userText,
  assistantText,
  currentTitle,
  updateTitle,
}: {
  client: OpenRouterClient
  modelId: string
  userText: string
  assistantText: string
  currentTitle: string | undefined
  updateTitle: UpdateTitle
}): Promise<void> {
  if (currentTitle !== DEFAULT_CHAT_TITLE) {
    return
  }

  try {
    const { text } = await generateText({
      model: client.chat(modelId),
      system:
        "Write a concise chat title using 3 to 6 words. No quotes. No trailing punctuation.",
      messages: [
        {
          role: "user",
          content: `User message:\n${userText}\n\nAssistant reply:\n${assistantText}`,
        },
      ],
      maxOutputTokens: CHAT_TITLE_OUTPUT_TOKENS,
    })

    const title = text
      .replace(/["']/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, CHAT_TITLE_MAX)

    if (title) {
      await updateTitle(title)
    }
  } catch {
    // Never break the main reply flow because of a title.
  }
}
