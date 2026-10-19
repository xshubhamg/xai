"use node"

import { streamText } from "ai"
import { v } from "convex/values"

import { api, internal } from "./_generated/api"
import type { Id } from "./_generated/dataModel"
import { action, type ActionCtx } from "./_generated/server"
import { createOpenRouterClient } from "./lib/ai/client"
import { toModelMessages } from "./lib/ai/history"
import {
  buildSystemMessage,
  resolveModelId,
  type UserSettingsView,
} from "./lib/ai/prompt"
import { streamAssistantReply, type AssistantWriters } from "./lib/ai/stream"
import { maybeGenerateChatTitle } from "./lib/ai/title"
import {
  DEFAULT_CHAT_TITLE,
  HISTORY_LIMIT,
  MAX_OUTPUT_TOKENS,
  USER_TEXT_MAX,
} from "./lib/constants"
import { validation } from "./lib/errors"
import { requireUserId } from "./lib/requireUser"

const MISSING_API_KEY_MESSAGE =
  "Add OPENROUTER_API_KEY in the Convex dashboard (this deployment’s environment) to enable replies."

type TurnResult =
  | { ok: true }
  | { ok: false; reason: "missing_api_key" | "model_error" }

/**
 * Runs one assistant turn: loads context, streams the reply into the database, and
 * (for a fresh chat) generates a title. Shared by `completeTurn` and `regenerate`.
 */
async function runAssistantTurn(
  ctx: ActionCtx,
  {
    userId,
    chatId,
    userText,
    imageUrls,
  }: {
    userId: string
    chatId: Id<"chats">
    userText: string
    imageUrls: string[]
  }
): Promise<TurnResult> {
  const settings = await ctx.runQuery(api.settings.get, {})
  if (!settings) {
    throw validation("User settings not found")
  }
  const chat = await ctx.runQuery(api.chats.get, { chatId })
  const history = await ctx.runQuery(internal.messages.listForModel, {
    userId,
    chatId,
    limit: HISTORY_LIMIT,
  })

  const client = createOpenRouterClient()
  if (!client) {
    await ctx.runMutation(internal.messages.insertAssistant, {
      userId,
      chatId,
      text: MISSING_API_KEY_MESSAGE,
    })
    return { ok: false, reason: "missing_api_key" }
  }

  const settingsView: UserSettingsView = settings
  const modelId = resolveModelId(chat?.modelId, settingsView.modelId)
  const system = buildSystemMessage(settingsView)
  const messages = toModelMessages(history, {
    lastUserText: userText,
    imageUrls,
  })

  const writers: AssistantWriters = {
    insert: (args) => ctx.runMutation(internal.messages.insertAssistant, args),
    update: (args) => ctx.runMutation(internal.messages.updateAssistant, args),
  }

  try {
    const result = streamText({
      model: client.chat(modelId),
      system,
      messages,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    })

    const assistantText = await streamAssistantReply({
      writers,
      userId,
      chatId,
      result,
    })

    if (chat?.title === DEFAULT_CHAT_TITLE) {
      await maybeGenerateChatTitle({
        client,
        modelId,
        userText,
        assistantText,
        currentTitle: chat.title,
        updateTitle: (title) =>
          ctx.runMutation(api.chats.updateTitle, { chatId, title }),
      })
    }

    return { ok: true }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Model request failed."
    await ctx.runMutation(internal.messages.insertAssistant, {
      userId,
      chatId,
      text: `Error: ${message}`,
    })
    return { ok: false, reason: "model_error" }
  }
}

export const completeTurn = action({
  args: {
    chatId: v.id("chats"),
    userText: v.string(),
    imageStorageIds: v.optional(v.array(v.id("_storage"))),
  },
  handler: async (ctx, args): Promise<TurnResult> => {
    const userId = await requireUserId(ctx)

    const trimmed = args.userText.trim()
    const imageStorageIds = args.imageStorageIds ?? []
    if (!trimmed && imageStorageIds.length === 0) {
      throw validation("A message or attachment is required.")
    }
    if (trimmed.length > USER_TEXT_MAX) {
      throw validation("Message is too long.")
    }

    const displayText = trimmed || "(attachment)"

    await ctx.runMutation(internal.messages.insertUser, {
      userId,
      chatId: args.chatId,
      text: displayText,
      imageStorageIds: imageStorageIds.length ? imageStorageIds : undefined,
    })

    const imageUrls = imageStorageIds.length
      ? await ctx.runQuery(internal.files.listOwnedStorageUrls, {
          userId,
          storageIds: imageStorageIds,
        })
      : []

    return await runAssistantTurn(ctx, {
      userId,
      chatId: args.chatId,
      userText: trimmed,
      imageUrls,
    })
  },
})

export const regenerate = action({
  args: {
    chatId: v.id("chats"),
    messageId: v.id("messages"),
  },
  handler: async (ctx, args): Promise<TurnResult> => {
    const userId = await requireUserId(ctx)

    await ctx.runMutation(internal.messages.truncateAfter, {
      userId,
      chatId: args.chatId,
      messageId: args.messageId,
    })

    const history = await ctx.runQuery(internal.messages.listForModel, {
      userId,
      chatId: args.chatId,
      limit: HISTORY_LIMIT,
    })

    const lastUserMessage = [...history]
      .reverse()
      .find((m) => m.role === "user")
    const imageStorageIds = lastUserMessage?.imageStorageIds ?? []
    const imageUrls = imageStorageIds.length
      ? await ctx.runQuery(internal.files.listOwnedStorageUrls, {
          userId,
          storageIds: imageStorageIds,
        })
      : []

    return await runAssistantTurn(ctx, {
      userId,
      chatId: args.chatId,
      userText: lastUserMessage?.text ?? "",
      imageUrls,
    })
  },
})
