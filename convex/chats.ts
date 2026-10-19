import { v } from "convex/values"

import type { Doc, Id } from "./_generated/dataModel"
import type { MutationCtx } from "./_generated/server"
import { mutation, query } from "./_generated/server"
import {
  CHAT_LIST_LIMIT,
  CHAT_TITLE_MAX,
  DEFAULT_CHAT_TITLE,
  MODEL_ID_MAX,
} from "./lib/constants"
import { getOwnedChat, requireOwnedChat } from "./lib/guards"
import { getUserIdOrNull, requireUserId } from "./lib/requireUser"
import { truncate } from "./lib/util"

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getUserIdOrNull(ctx)
    if (!userId) {
      return []
    }
    return await ctx.db
      .query("chats")
      .withIndex("by_user_updated", (q) => q.eq("userId", userId))
      .order("desc")
      .take(CHAT_LIST_LIMIT)
  },
})

export const get = query({
  args: { chatId: v.id("chats") },
  handler: async (ctx, { chatId }) => {
    const userId = await getUserIdOrNull(ctx)
    if (!userId) {
      return null
    }
    return await getOwnedChat(ctx, chatId, userId)
  },
})

export const create = mutation({
  args: {
    title: v.optional(v.string()),
    modelId: v.optional(v.string()),
  },
  handler: async (ctx, { title, modelId }) => {
    const userId = await requireUserId(ctx)
    return await ctx.db.insert("chats", {
      userId,
      title: truncate(title ?? DEFAULT_CHAT_TITLE, CHAT_TITLE_MAX),
      modelId: modelId ? truncate(modelId, MODEL_ID_MAX) : undefined,
      updatedAt: Date.now(),
    })
  },
})

export const updateTitle = mutation({
  args: {
    chatId: v.id("chats"),
    title: v.string(),
  },
  handler: async (ctx, { chatId, title }) => {
    const userId = await requireUserId(ctx)
    const chat = await requireOwnedChat(ctx, chatId, userId)
    await ctx.db.patch(chat._id, {
      title: truncate(title, CHAT_TITLE_MAX),
      updatedAt: Date.now(),
    })
  },
})

export const updateModel = mutation({
  args: {
    chatId: v.id("chats"),
    modelId: v.string(),
  },
  handler: async (ctx, { chatId, modelId }) => {
    const userId = await requireUserId(ctx)
    const chat = await requireOwnedChat(ctx, chatId, userId)
    await ctx.db.patch(chat._id, {
      modelId: truncate(modelId, MODEL_ID_MAX),
      updatedAt: Date.now(),
    })
  },
})

/** Deletes a chat, all of its messages, and any storage files they reference. */
export const remove = mutation({
  args: { chatId: v.id("chats") },
  handler: async (ctx, { chatId }) => {
    const userId = await requireUserId(ctx)
    const chat = await requireOwnedChat(ctx, chatId, userId)

    const messages = await ctx.db
      .query("messages")
      .withIndex("by_chat", (q) => q.eq("chatId", chatId))
      .collect()

    for (const message of messages) {
      await deleteMessageAssets(ctx, message)
      await ctx.db.delete(message._id)
    }

    await ctx.db.delete(chat._id)
  },
})

async function deleteMessageAssets(
  ctx: MutationCtx,
  message: Doc<"messages">
): Promise<void> {
  const storageIds: Id<"_storage">[] = message.imageStorageIds ?? []
  for (const storageId of storageIds) {
    const asset = await ctx.db
      .query("uploadAssets")
      .withIndex("by_storage", (q) => q.eq("storageId", storageId))
      .unique()
    if (asset) {
      await ctx.db.delete(asset._id)
    }
    try {
      await ctx.storage.delete(storageId)
    } catch {
      // Already gone — nothing to clean up.
    }
  }
}
