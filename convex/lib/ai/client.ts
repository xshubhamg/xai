import { createOpenAI } from "@ai-sdk/openai"

export type OpenRouterClient = ReturnType<typeof createOpenAI>

const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"
const OPENROUTER_APP_TITLE = "xai"
const FALLBACK_REFERER = "http://localhost:3000"

/**
 * Builds an OpenRouter client (OpenAI-compatible).
 *
 * Returns `null` when no API key is configured so callers can surface a friendly
 * message instead of throwing.
 */
export function createOpenRouterClient(): OpenRouterClient | null {
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) {
    return null
  }
  return createOpenAI({
    baseURL: OPENROUTER_BASE_URL,
    apiKey,
    headers: {
      "HTTP-Referer": process.env.SITE_URL ?? FALLBACK_REFERER,
      "X-Title": OPENROUTER_APP_TITLE,
    },
  })
}
