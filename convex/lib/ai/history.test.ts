import { describe, expect, it } from "vitest"

import { toModelMessages } from "./history"

describe("toModelMessages", () => {
  it("maps user and assistant rows", () => {
    const messages = toModelMessages([
      { role: "user", text: "hi" },
      { role: "assistant", text: "hello" },
    ])

    expect(messages).toEqual([
      { role: "user", content: "hi" },
      { role: "assistant", content: "hello" },
    ])
  })

  it("skips system rows", () => {
    const messages = toModelMessages([
      { role: "system", text: "ignore me" },
      { role: "user", text: "hi" },
    ])

    expect(messages).toEqual([{ role: "user", content: "hi" }])
  })

  it("attaches images to the newest user turn", () => {
    const url = "https://cdn.example.com/cat.png"
    const messages = toModelMessages(
      [
        { role: "user", text: "older" },
        { role: "user", text: "describe this" },
      ],
      { lastUserText: "describe this", imageUrls: [url] }
    )

    expect(messages.at(-1)).toEqual({
      role: "user",
      content: [
        { type: "text", text: "describe this" },
        { type: "image", image: new URL(url) },
      ],
    })
  })

  it("supports attachment-only turns", () => {
    const url = "https://cdn.example.com/cat.png"
    const messages = toModelMessages([{ role: "user", text: "(attachment)" }], {
      lastUserText: "   ",
      imageUrls: [url],
    })

    expect(messages.at(-1)).toEqual({
      role: "user",
      content: [{ type: "image", image: new URL(url) }],
    })
  })

  it("keeps stored text when there are no images", () => {
    const messages = toModelMessages([{ role: "user", text: "stored text" }], {
      lastUserText: "ignored",
      imageUrls: [],
    })

    expect(messages).toEqual([{ role: "user", content: "stored text" }])
  })
})
