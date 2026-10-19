import type { ImagePart, ModelMessage, TextPart } from "ai"

/** The minimum shape needed from a stored message row. */
export type HistoryMessage = {
  role: "user" | "assistant" | "system"
  text: string
}

export type BuildHistoryOptions = {
  /** Trimmed text of the newest user turn (empty when it is attachments-only). */
  lastUserText?: string
  /** Resolved storage URLs for the newest user turn's image attachments. */
  imageUrls?: string[]
}

type UserContent = Array<TextPart | ImagePart>

/**
 * Converts stored rows into AI SDK model messages.
 *
 * The newest user message is special-cased: attachments are not part of the stored
 * text, so we rebuild its content from the raw text plus resolved image URLs. System
 * rows are skipped (the system prompt is passed separately).
 */
export function toModelMessages(
  history: HistoryMessage[],
  { lastUserText, imageUrls = [] }: BuildHistoryOptions = {}
): ModelMessage[] {
  const messages: ModelMessage[] = []

  for (let i = 0; i < history.length; i++) {
    const message = history[i]!

    if (message.role === "system") {
      continue
    }

    if (message.role === "assistant") {
      messages.push({ role: "assistant", content: message.text })
      continue
    }

    const isLast = i === history.length - 1

    if (isLast && imageUrls.length > 0) {
      const content: UserContent = []
      const text = lastUserText?.trim() ?? ""
      if (text) {
        content.push({ type: "text", text })
      }
      for (const url of imageUrls) {
        content.push({ type: "image", image: new URL(url) })
      }
      messages.push({
        role: "user",
        content: content.length ? content : [{ type: "text", text: " " }],
      })
      continue
    }

    messages.push({ role: "user", content: message.text })
  }

  return messages
}
