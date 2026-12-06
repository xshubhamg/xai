"use client"

import type { ReactNode } from "react"

import { LogoMark } from "@/components/brand/logo"

/** Start state shown when a chat has no messages yet. */
export function ChatEmptyState({ composer }: { composer: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100svh-140px)] flex-col items-center justify-center px-6">
      <div className="mb-10 flex flex-col items-center gap-5 text-center">
        <LogoMark className="size-14" />
        <div className="space-y-2">
          <h2 className="font-heading text-3xl font-semibold tracking-tight">
            How can I help you today?
          </h2>
          <p className="text-muted-foreground">
            Ask a question, attach an image, or pick up a thread from the
            sidebar.
          </p>
        </div>
      </div>
      {composer}
    </div>
  )
}
