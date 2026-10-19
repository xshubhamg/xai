import { ConvexError } from "convex/values"
import { describe, expect, it } from "vitest"

import {
  appError,
  conflict,
  notFound,
  providerError,
  rateLimited,
  unauthorized,
  validation,
} from "./errors"

describe("errors", () => {
  it("builds a structured ConvexError", () => {
    const error = appError("VALIDATION", "nope")
    expect(error).toBeInstanceOf(ConvexError)
    expect(error.data).toEqual({ code: "VALIDATION", message: "nope" })
  })

  it("exposes helpers with stable codes", () => {
    expect(unauthorized().data.code).toBe("UNAUTHORIZED")
    expect(notFound("Chat").data.message).toMatch(/Chat/)
    expect(validation("bad input").data.message).toBe("bad input")
    expect(conflict("taken").data.code).toBe("CONFLICT")
    expect(rateLimited().data.code).toBe("RATE_LIMITED")
    expect(providerError("boom").data.code).toBe("PROVIDER_ERROR")
  })

  it("falls back to sensible defaults", () => {
    expect(unauthorized().data.message).toMatch(/signed in/i)
    expect(rateLimited().data.message).toMatch(/too many/i)
    expect(notFound().data.message).toMatch(/resource/i)
  })
})
