/**
 * Shared limits and defaults for the backend.
 *
 * Keeping these in one place makes the API surface predictable and avoids magic
 * numbers scattered across feature modules.
 */

// --- Messages ---------------------------------------------------------------
export const USER_TEXT_MAX = 32_000
export const ASSISTANT_TEXT_MAX = 32_000
/** How many prior messages are sent to the model as context. */
export const HISTORY_LIMIT = 36
export const MESSAGE_PAGE_DEFAULT = 80
export const MESSAGE_PAGE_MAX = 200
/** Minimum gap between streaming writes to the database. */
export const STREAM_WRITE_THROTTLE_MS = 250
export const MAX_OUTPUT_TOKENS = 4_096

// --- Chats ------------------------------------------------------------------
export const CHAT_TITLE_MAX = 200
export const CHAT_TITLE_OUTPUT_TOKENS = 24
export const CHAT_LIST_LIMIT = 100
export const DEFAULT_CHAT_TITLE = "New chat"

// --- Search -----------------------------------------------------------------
export const SEARCH_QUERY_MAX = 200
export const SEARCH_RESULT_DEFAULT = 32
export const SEARCH_RESULT_MAX = 64

// --- Settings ---------------------------------------------------------------
export const MODEL_ID_MAX = 200
export const SYSTEM_PROMPT_MAX = 16_000
export const PERSONALITY_MAX = 4_000

// --- Uploads ----------------------------------------------------------------
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024 // 10 MB
export const ALLOWED_UPLOAD_PREFIX = "image/"

// --- AI defaults ------------------------------------------------------------
export const DEFAULT_MODEL_ID = "openai/gpt-oss-120b:free"
export const DEFAULT_SYSTEM_PROMPT = "You are a concise, helpful assistant."
export const DEFAULT_PERSONALITY = "Neutral, clear, and friendly."
