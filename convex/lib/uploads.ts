import { ALLOWED_UPLOAD_PREFIX, MAX_UPLOAD_BYTES } from "./constants"

export type UploadMetadata = {
  size: number
  contentType?: string | null
}

/**
 * Validates an upload's storage metadata.
 * Returns a human-readable problem message, or `null` when the upload is acceptable.
 */
export function validateUpload(metadata: UploadMetadata): string | null {
  if (metadata.size > MAX_UPLOAD_BYTES) {
    return "File is too large (max 10 MB)."
  }
  if (
    metadata.contentType &&
    !metadata.contentType.startsWith(ALLOWED_UPLOAD_PREFIX)
  ) {
    return "Only image uploads are supported."
  }
  return null
}
