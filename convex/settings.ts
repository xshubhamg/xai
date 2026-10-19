import { v } from "convex/values"

import { mutation, query } from "./_generated/server"
import {
  DEFAULT_MODEL_ID,
  DEFAULT_PERSONALITY,
  DEFAULT_SYSTEM_PROMPT,
  MODEL_ID_MAX,
  PERSONALITY_MAX,
  SYSTEM_PROMPT_MAX,
} from "./lib/constants"
import { getUserIdOrNull, requireUserId } from "./lib/requireUser"
import { truncate } from "./lib/util"

export const get = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getUserIdOrNull(ctx)
    if (!userId) {
      return null
    }
    const existing = await ctx.db
      .query("userSettings")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique()
    if (existing) {
      return existing
    }
    return {
      userId,
      systemPrompt: DEFAULT_SYSTEM_PROMPT,
      personality: DEFAULT_PERSONALITY,
      modelId: DEFAULT_MODEL_ID,
    }
  },
})

export const upsert = mutation({
  args: {
    systemPrompt: v.optional(v.string()),
    personality: v.optional(v.string()),
    modelId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx)
    const existing = await ctx.db
      .query("userSettings")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique()

    // Preserve any field the caller did not provide instead of resetting to defaults.
    const systemPrompt = truncate(
      args.systemPrompt ?? existing?.systemPrompt ?? DEFAULT_SYSTEM_PROMPT,
      SYSTEM_PROMPT_MAX
    )
    const personality = truncate(
      args.personality ?? existing?.personality ?? DEFAULT_PERSONALITY,
      PERSONALITY_MAX
    )
    const modelId = truncate(
      args.modelId ?? existing?.modelId ?? DEFAULT_MODEL_ID,
      MODEL_ID_MAX
    )

    if (existing) {
      await ctx.db.patch(existing._id, { systemPrompt, personality, modelId })
      return existing._id
    }
    return await ctx.db.insert("userSettings", {
      userId,
      systemPrompt,
      personality,
      modelId,
    })
  },
})
