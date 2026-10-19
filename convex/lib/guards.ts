import type { Doc, Id } from "../_generated/dataModel"
import type { MutationCtx, QueryCtx } from "../_generated/server"
import { notFound } from "./errors"

/**
 * Loads a chat and asserts the given user owns it.
 *
 * Both "missing" and "owned by someone else" raise the same NOT_FOUND error so the
 * backend never leaks the existence of another user's data.
 */
export async function requireOwnedChat(
  ctx: QueryCtx | MutationCtx,
  chatId: Id<"chats">,
  userId: string
): Promise<Doc<"chats">> {
  const chat = await ctx.db.get(chatId)
  if (!chat || chat.userId !== userId) {
    throw notFound("Chat")
  }
  return chat
}

/**
 * Query-friendly variant: returns `null` instead of throwing so listeners can render
 * an empty state without surfacing an error to the client.
 */
export async function getOwnedChat(
  ctx: QueryCtx | MutationCtx,
  chatId: Id<"chats">,
  userId: string
): Promise<Doc<"chats"> | null> {
  const chat = await ctx.db.get(chatId)
  if (!chat || chat.userId !== userId) {
    return null
  }
  return chat
}
