import { describe, expect, it } from "vitest"

import { api, internal } from "./_generated/api"
import type { Id } from "./_generated/dataModel"
import { setupTest, type TestCtx } from "./test.setup"

const ALICE = { subject: "user_alice" }
const BOB = { subject: "user_bob" }

async function storeImage(t: TestCtx) {
  return await t.run(async (ctx) =>
    ctx.storage.store(new Blob(["image-bytes"], { type: "image/png" }))
  )
}

async function register(t: TestCtx, storageId: Id<"_storage">, userId: string) {
  return await t.run(async (ctx) =>
    ctx.db.insert("uploadAssets", { storageId, userId, createdAt: Date.now() })
  )
}

describe("files", () => {
  it("resolves an owned attachment to a URL", async () => {
    const t = setupTest()
    const storageId = await storeImage(t)
    await register(t, storageId, ALICE.subject)

    const urls = await t.query(internal.files.listOwnedStorageUrls, {
      userId: ALICE.subject,
      storageIds: [storageId],
    })

    expect(urls).toHaveLength(1)
    expect(urls[0]).toMatch(/^https?:\/\//)
  })

  it("returns an empty list when there is nothing to resolve", async () => {
    const t = setupTest()
    const urls = await t.query(internal.files.listOwnedStorageUrls, {
      userId: ALICE.subject,
      storageIds: [],
    })
    expect(urls).toEqual([])
  })

  it("never resolves another user's attachment", async () => {
    const t = setupTest()
    const storageId = await storeImage(t)
    await register(t, storageId, ALICE.subject)

    await expect(
      t.query(internal.files.listOwnedStorageUrls, {
        userId: BOB.subject,
        storageIds: [storageId],
      })
    ).rejects.toThrow()
  })

  it("does not resolve an unregistered attachment", async () => {
    const t = setupTest()
    const storageId = await storeImage(t)

    await expect(
      t.query(internal.files.listOwnedStorageUrls, {
        userId: ALICE.subject,
        storageIds: [storageId],
      })
    ).rejects.toThrow()
  })

  it("is idempotent when the same upload is registered twice", async () => {
    const t = setupTest()
    const storageId = await storeImage(t)
    const existingId = await register(t, storageId, ALICE.subject)

    const result = await t
      .withIdentity(ALICE)
      .mutation(api.files.registerUpload, { storageId })

    expect(result).toBe(existingId)
  })

  it("refuses to re-register another user's upload", async () => {
    const t = setupTest()
    const storageId = await storeImage(t)
    await register(t, storageId, ALICE.subject)

    await expect(
      t.withIdentity(BOB).mutation(api.files.registerUpload, { storageId })
    ).rejects.toThrow()
  })

  it("requires authentication to register an upload", async () => {
    const t = setupTest()
    const storageId = await storeImage(t)
    await expect(
      t.mutation(api.files.registerUpload, { storageId })
    ).rejects.toThrow()
  })

  it("requires authentication to mint an upload URL", async () => {
    const t = setupTest()
    await expect(t.mutation(api.files.generateUploadUrl, {})).rejects.toThrow()
  })
})
