"use client"

import { Plus, Trash } from "@phosphor-icons/react"

import { LogoMark } from "@/components/brand/logo"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { Id } from "@/convex/_generated/dataModel"
import { cn } from "@/lib/utils"

type ChatSummary = {
  _id: Id<"chats">
  title: string
  updatedAt: number
}

/** Thread list with a "new chat" action and per-row delete. */
export function ChatSidebar({
  chats,
  activeChatId,
  onSelect,
  onNew,
  onDelete,
  showHeader = false,
}: {
  chats: ChatSummary[]
  activeChatId: Id<"chats"> | null
  onSelect: (id: Id<"chats">) => void
  onNew: () => void
  onDelete: (id: Id<"chats">) => void
  showHeader?: boolean
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {showHeader && (
        <div className="flex items-center gap-3 border-b border-border/40 bg-background/40 px-5 py-4">
          <div className="landing-badge flex size-8 items-center justify-center rounded-lg shadow-sm">
            <LogoMark className="size-5" />
          </div>
          <span className="font-heading font-semibold tracking-tight text-foreground/80">
            Threads
          </span>
        </div>
      )}

      <div className="p-4">
        <Button
          className="w-full gap-2 rounded-xl font-semibold shadow-md shadow-primary/10"
          variant="secondary"
          onClick={onNew}
        >
          <Plus className="size-4" weight="bold" />
          New Thread
        </Button>
      </div>

      <ScrollArea className="min-h-0 flex-1">
        <ul className="space-y-1 px-3 pb-6">
          {chats.map((chat) => (
            <li key={chat._id} className="group relative">
              <button
                type="button"
                onClick={() => onSelect(chat._id)}
                className={cn(
                  "w-full rounded-xl px-3 py-2.5 pr-10 text-left text-sm transition-all duration-200 hover:bg-muted/60",
                  activeChatId === chat._id
                    ? "bg-primary/10 font-semibold text-primary shadow-sm ring-1 ring-primary/20"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span className="line-clamp-1">{chat.title}</span>
              </button>
              <button
                type="button"
                title="Delete chat"
                aria-label={`Delete chat: ${chat.title}`}
                onClick={(event) => {
                  event.stopPropagation()
                  onDelete(chat._id)
                }}
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-1.5 text-muted-foreground opacity-0 transition-all group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  )
}
