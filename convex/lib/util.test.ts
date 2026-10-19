import { describe, expect, it } from "vitest"

import { clamp, truncate } from "./util"

describe("clamp", () => {
  it("returns the value when inside the range", () => {
    expect(clamp(5, 1, 10)).toBe(5)
  })

  it("clamps to the bounds", () => {
    expect(clamp(-3, 1, 10)).toBe(1)
    expect(clamp(99, 1, 10)).toBe(10)
  })
})

describe("truncate", () => {
  it("leaves short strings untouched", () => {
    expect(truncate("hello", 10)).toBe("hello")
  })

  it("cuts long strings to the limit", () => {
    expect(truncate("hello world", 5)).toBe("hello")
    expect(truncate("hello", 5)).toBe("hello")
  })
})
