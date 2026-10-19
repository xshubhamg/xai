"use client"

import { ChatCircle } from "@phosphor-icons/react"
import type { ReactNode } from "react"

/** Landing state shown when a chat has no messages yet. */
export function ChatEmptyState({ composer }: { composer: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100svh-140px)] flex-col items-center justify-center px-6">
      <div className="mb-10 flex flex-col items-center gap-5 text-center">
        <div className="landing-badge flex size-16 items-center justify-center rounded-2xl border-primary/20 bg-primary/5 shadow-lg">
          <ChatCircle className="size-10 text-primary" weight="duotone" />
        </div>
        <div className="space-y-2">
          <h2 className="font-heading text-3xl font-semibold tracking-tight">
            How can I help you today?
          </h2>
          <p className="font-medium text-muted-foreground">
            Start a new conversation or select a thread from the sidebar.
          </p>
        </div>
      </div>
      {composer}
    </div>
  )
}
