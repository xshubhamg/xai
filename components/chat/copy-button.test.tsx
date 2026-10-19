// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { CopyButton } from "./copy-button"

afterEach(() => {
  cleanup()
})

describe("CopyButton", () => {
  it("copies the given text to the clipboard", async () => {
    const user = userEvent.setup()
    const writeText = vi.spyOn(navigator.clipboard, "writeText")

    render(<CopyButton text="hello world" />)
    await user.click(screen.getByRole("button", { name: "Copy" }))

    expect(writeText).toHaveBeenCalledWith("hello world")
  })

  it("exposes a custom accessible label", () => {
    render(<CopyButton text="x" label="Duplicate" />)
    expect(
      screen.getByRole("button", { name: "Duplicate" })
    ).toBeInTheDocument()
  })
})
