import { v } from "convex/values"

import { internalQuery, mutation } from "./_generated/server"
import { ALLOWED_UPLOAD_PREFIX, MAX_UPLOAD_BYTES } from "./lib/constants"
import { conflict, notFound, validation } from "./lib/errors"
import { requireUserId } from "./lib/requireUser"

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
    if (metadata.size > MAX_UPLOAD_BYTES) {
      throw validation("File is too large (max 10 MB).")
    }
    if (
      metadata.contentType &&
      !metadata.contentType.startsWith(ALLOWED_UPLOAD_PREFIX)
    ) {
      throw validation("Only image uploads are supported.")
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
