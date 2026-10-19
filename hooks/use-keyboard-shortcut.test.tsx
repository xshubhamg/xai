// @vitest-environment jsdom
import { renderHook } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { useKeyboardShortcut } from "./use-keyboard-shortcut"

function press(key: string, init: KeyboardEventInit = {}) {
  window.dispatchEvent(new KeyboardEvent("keydown", { key, ...init }))
}

describe("useKeyboardShortcut", () => {
  it("fires when the key is pressed with a modifier", () => {
    const handler = vi.fn()
    renderHook(() => useKeyboardShortcut("k", handler, { mod: true }))

    press("k", { metaKey: true })

    expect(handler).toHaveBeenCalledOnce()
  })

  it("treats ctrl as equivalent to cmd", () => {
    const handler = vi.fn()
    renderHook(() => useKeyboardShortcut("k", handler, { mod: true }))

    press("k", { ctrlKey: true })

    expect(handler).toHaveBeenCalledOnce()
  })

  it("ignores the key without the modifier", () => {
    const handler = vi.fn()
    renderHook(() => useKeyboardShortcut("k", handler, { mod: true }))

    press("k")

    expect(handler).not.toHaveBeenCalled()
  })
})
