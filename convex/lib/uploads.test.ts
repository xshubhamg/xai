import { describe, expect, it } from "vitest"

import { MAX_UPLOAD_BYTES } from "./constants"
import { validateUpload } from "./uploads"

describe("validateUpload", () => {
  it("accepts an image within the size limit", () => {
    expect(validateUpload({ size: 1024, contentType: "image/png" })).toBeNull()
  })

  it("accepts a file with unknown content type", () => {
    expect(validateUpload({ size: 1024 })).toBeNull()
  })

  it("rejects files over the size limit", () => {
    expect(
      validateUpload({ size: MAX_UPLOAD_BYTES + 1, contentType: "image/png" })
    ).toMatch(/too large/i)
  })

  it("rejects non-image content types", () => {
    expect(
      validateUpload({ size: 1024, contentType: "application/pdf" })
    ).toMatch(/image/i)
  })
})
