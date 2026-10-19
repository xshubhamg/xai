"use client"

import {
  ArrowsClockwise,
  Export,
  ThumbsDown,
  ThumbsUp,
} from "@phosphor-icons/react"

import { CopyButton } from "@/components/chat/copy-button"
import { MessageMarkdown } from "@/components/chat/message-markdown"
import type { Id } from "@/convex/_generated/dataModel"
import { cn } from "@/lib/utils"

export type ChatMessageData = {
  _id: Id<"messages">
  role: "user" | "assistant" | "system"
  text: string
  imageStorageIds?: Id<"_storage">[]
}

/** A single message bubble with actions for assistant replies. */
export function ChatMessage({
  message,
  pending,
  onRegenerate,
}: {
  message: ChatMessageData
  pending: boolean
  onRegenerate: (messageId: Id<"messages">) => void
}) {
  const isUser = message.role === "user"

  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        isUser ? "items-end" : "items-start"
      )}
    >
      <div
        className={cn(
          "transition-all duration-300",
          isUser
            ? "landing-message max-w-[85%] self-end rounded-2xl rounded-tr-sm border-transparent bg-bubble-user text-bubble-user-foreground shadow-sm md:max-w-[80%]"
            : "w-full self-start text-foreground/90"
        )}
      >
        {message.role === "assistant" ? (
          <div className="space-y-4 py-2">
            <MessageMarkdown>{message.text}</MessageMarkdown>
            <div className="flex items-center gap-1 border-t border-border/10 pt-3 opacity-50 transition-opacity hover:opacity-100">
              <CopyButton text={message.text} />
              <button
                type="button"
                title="Good response"
                aria-label="Good response"
                className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <ThumbsUp className="size-4" />
              </button>
              <button
                type="button"
                title="Bad response"
                aria-label="Bad response"
                className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <ThumbsDown className="size-4" />
              </button>
              <button
                type="button"
                title="Share"
                aria-label="Share response"
                className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Export className="size-4" />
              </button>
              <button
                type="button"
                title="Regenerate"
                aria-label="Regenerate response"
                className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                disabled={pending}
                onClick={() => void onRegenerate(message._id)}
              >
                <ArrowsClockwise
                  className={cn("size-4", pending && "animate-spin")}
                />
              </button>
            </div>
          </div>
        ) : (
          <p className="text-base font-medium whitespace-pre-wrap">
            {message.text}
          </p>
        )}

        {message.imageStorageIds?.length ? (
          <div className="mt-3 flex flex-wrap gap-2 border-t border-border/15 pt-3">
            {message.imageStorageIds.map((storageId) => (
              <div
                key={storageId}
                className="rounded-md bg-background/40 px-2 py-1 text-[10px] font-bold tracking-wider uppercase"
              >
                Attachment
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}
