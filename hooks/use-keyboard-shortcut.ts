"use client"

import { useEffect, useRef } from "react"

type ShortcutOptions = {
  /** Require cmd (macOS) or ctrl (other platforms). Treated interchangeably. */
  mod?: boolean
  shift?: boolean
}

/**
 * Fires `handler` when the given key is pressed, optionally with a modifier.
 *
 * The handler is kept in a ref (updated in an effect) so callers do not need to
 * memoize it and the listener is not re-subscribed on every render.
 */
export function useKeyboardShortcut(
  key: string,
  handler: () => void,
  { mod = false, shift = false }: ShortcutOptions = {}
): void {
  const handlerRef = useRef(handler)

  useEffect(() => {
    handlerRef.current = handler
  }, [handler])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== key.toLowerCase()) {
        return
      }
      if (event.shiftKey !== shift) {
        return
      }
      const hasModifier = event.metaKey || event.ctrlKey
      if (mod !== hasModifier) {
        return
      }
      event.preventDefault()
      handlerRef.current()
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [key, mod, shift])
}
