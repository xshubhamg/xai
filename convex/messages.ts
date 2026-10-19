import { v } from "convex/values"

import { internalMutation, internalQuery, query } from "./_generated/server"
import {
  ASSISTANT_TEXT_MAX,
  MESSAGE_PAGE_DEFAULT,
  MESSAGE_PAGE_MAX,
  SEARCH_QUERY_MAX,
  SEARCH_RESULT_DEFAULT,
  SEARCH_RESULT_MAX,
  USER_TEXT_MAX,
} from "./lib/constants"
import { notFound, validation } from "./lib/errors"
import { getOwnedChat, requireOwnedChat } from "./lib/guards"
import { getUserIdOrNull } from "./lib/requireUser"
import { clamp, truncate } from "./lib/util"

export const listByChat = query({
  args: {
    chatId: v.id("chats"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, { chatId, limit }) => {
    const userId = await getUserIdOrNull(ctx)
    if (!userId) {
      return []
    }
    const chat = await getOwnedChat(ctx, chatId, userId)
    if (!chat) {
      return []
    }
    const take = clamp(limit ?? MESSAGE_PAGE_DEFAULT, 1, MESSAGE_PAGE_MAX)
    return await ctx.db
      .query("messages")
      .withIndex("by_chat", (q) => q.eq("chatId", chatId))
      .order("asc")
      .take(take)
  },
})

export const search = query({
  args: {
    query: v.string(),
    chatId: v.optional(v.id("chats")),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getUserIdOrNull(ctx)
    if (!userId) {
      return []
    }
    const trimmed = args.query.trim()
    if (!trimmed) {
      return []
    }
    if (trimmed.length > SEARCH_QUERY_MAX) {
      throw validation("Search query is too long.")
    }
    const take = clamp(
      args.limit ?? SEARCH_RESULT_DEFAULT,
      1,
      SEARCH_RESULT_MAX
    )
    return await ctx.db
      .query("messages")
      .withSearchIndex("search_text", (q) => {
        let chain = q.search("text", trimmed).eq("userId", userId)
        if (args.chatId) {
          chain = chain.eq("chatId", args.chatId)
        }
        return chain
      })
      .take(take)
  },
})

export const listForModel = internalQuery({
  args: {
    userId: v.string(),
    chatId: v.id("chats"),
    limit: v.number(),
  },
  handler: async (ctx, { userId, chatId, limit }) => {
    const chat = await getOwnedChat(ctx, chatId, userId)
    if (!chat) {
      return []
    }
    const take = clamp(limit, 1, MESSAGE_PAGE_MAX)
    const rows = await ctx.db
      .query("messages")
      .withIndex("by_chat", (q) => q.eq("chatId", chatId))
      .order("desc")
      .take(take)
    return rows.reverse()
  },
})

export const insertUser = internalMutation({
  args: {
    userId: v.string(),
    chatId: v.id("chats"),
    text: v.string(),
    partsJson: v.optional(v.string()),
    imageStorageIds: v.optional(v.array(v.id("_storage"))),
  },
  handler: async (ctx, args) => {
    const trimmed = args.text.trim()
    if (!trimmed) {
      throw validation("Message cannot be empty.")
    }
    if (trimmed.length > USER_TEXT_MAX) {
      throw validation("Message is too long.")
    }
    const chat = await requireOwnedChat(ctx, args.chatId, args.userId)
    const id = await ctx.db.insert("messages", {
      chatId: chat._id,
      userId: args.userId,
      role: "user",
      text: trimmed,
      partsJson: args.partsJson,
      imageStorageIds: args.imageStorageIds,
    })
    await ctx.db.patch(chat._id, { updatedAt: Date.now() })
    return id
  },
})

export const insertAssistant = internalMutation({
  args: {
    userId: v.string(),
    chatId: v.id("chats"),
    text: v.string(),
  },
  handler: async (ctx, args) => {
    const chat = await requireOwnedChat(ctx, args.chatId, args.userId)
    const id = await ctx.db.insert("messages", {
      chatId: chat._id,
      userId: args.userId,
      role: "assistant",
      text: truncate(args.text, ASSISTANT_TEXT_MAX),
    })
    await ctx.db.patch(chat._id, { updatedAt: Date.now() })
    return id
  },
})

export const updateAssistant = internalMutation({
  args: {
    userId: v.string(),
    chatId: v.id("chats"),
    messageId: v.id("messages"),
    text: v.string(),
  },
  handler: async (ctx, args) => {
    const chat = await requireOwnedChat(ctx, args.chatId, args.userId)
    const message = await ctx.db.get(args.messageId)
    if (
      !message ||
      message.chatId !== chat._id ||
      message.userId !== args.userId
    ) {
      throw notFound("Message")
    }
    await ctx.db.patch(args.messageId, {
      text: truncate(args.text, ASSISTANT_TEXT_MAX),
    })
    await ctx.db.patch(chat._id, { updatedAt: Date.now() })
  },
})

/** Deletes the given message and everything after it (used before regenerating). */
export const truncateAfter = internalMutation({
  args: {
    userId: v.string(),
    chatId: v.id("chats"),
    messageId: v.id("messages"),
  },
  handler: async (ctx, args) => {
    const chat = await requireOwnedChat(ctx, args.chatId, args.userId)
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_chat", (q) => q.eq("chatId", args.chatId))
      .collect()

    const index = messages.findIndex((m) => m._id === args.messageId)
    if (index === -1) {
      return
    }

    for (const message of messages.slice(index)) {
      await ctx.db.delete(message._id)
    }
    await ctx.db.patch(chat._id, { updatedAt: Date.now() })
  },
})
