"use client"

import { useCallback, useState } from "react"
import { useMutation } from "convex/react"

import { api } from "@/convex/_generated/api"
import type { Id } from "@/convex/_generated/dataModel"
import { MAX_UPLOAD_BYTES } from "@/convex/lib/constants"

/**
 * Handles image uploads to Convex storage: validation, requesting an upload URL,
 * POSTing the file, and registering the resulting storage id.
 */
export function useImageUpload({ enabled }: { enabled: boolean }) {
  const [images, setImages] = useState<Id<"_storage">[]>([])
  const [uploading, setUploading] = useState(false)

  const generateUploadUrl = useMutation(api.files.generateUploadUrl)
  const registerUpload = useMutation(api.files.registerUpload)

  const pick = useCallback(
    async (file: File | null) => {
      if (!file || !enabled) {
        return
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        console.error("Image is too large (max 10 MB).")
        return
      }
      if (!file.type.startsWith("image/")) {
        console.error("Only image uploads are supported.")
        return
      }

      setUploading(true)
      try {
        const uploadUrl = await generateUploadUrl()
        const res = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": file.type || "application/octet-stream" },
          body: file,
        })
        const data = (await res.json()) as { storageId?: Id<"_storage"> }
        if (data.storageId) {
          await registerUpload({ storageId: data.storageId })
          setImages((prev) => [...prev, data.storageId!])
        }
      } catch (error) {
        console.error("Upload failed:", error)
      } finally {
        setUploading(false)
      }
    },
    [enabled, generateUploadUrl, registerUpload]
  )

  const clear = useCallback(() => setImages([]), [])

  return { images, uploading, pick, clear }
}
