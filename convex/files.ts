import { v } from "convex/values"

import { internalQuery, mutation } from "./_generated/server"
import { conflict, notFound, validation } from "./lib/errors"
import { requireUserId } from "./lib/requireUser"
import { validateUpload } from "./lib/uploads"

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireUserId(ctx)
    return await ctx.storage.generateUploadUrl()
  },
})

export const registerUpload = mutation({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, { storageId }) => {
    const userId = await requireUserId(ctx)

    const existing = await ctx.db
      .query("uploadAssets")
      .withIndex("by_storage", (q) => q.eq("storageId", storageId))
      .unique()

    if (existing) {
      if (existing.userId !== userId) {
        throw conflict("Upload already belongs to another user.")
      }
      return existing._id
    }

    const metadata = await ctx.storage.getMetadata(storageId)
    if (!metadata) {
      throw notFound("Upload")
    }
    const problem = validateUpload(metadata)
    if (problem) {
      throw validation(problem)
    }

    return await ctx.db.insert("uploadAssets", {
      storageId,
      userId,
      createdAt: Date.now(),
    })
  },
})

/**
 * Used by actions; file URLs are not secrets but must be resolved inside a query.
 * Only resolves uploads registered to the requesting user.
 */
export const listOwnedStorageUrls = internalQuery({
  args: {
    userId: v.string(),
    storageIds: v.array(v.id("_storage")),
  },
  handler: async (ctx, { userId, storageIds }) => {
    const urls: string[] = []

    for (const storageId of storageIds) {
      const asset = await ctx.db
        .query("uploadAssets")
        .withIndex("by_storage", (q) => q.eq("storageId", storageId))
        .unique()

      if (!asset || asset.userId !== userId) {
        throw notFound("Attachment")
      }

      const url = await ctx.storage.getUrl(storageId)
      if (!url) {
        throw notFound("Attachment")
      }
      urls.push(url)
    }

    return urls
  },
})
