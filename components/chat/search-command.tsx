"use client"

import { ChatCircle } from "@phosphor-icons/react"

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import type { Id } from "@/convex/_generated/dataModel"

type SearchHit = {
  _id: Id<"messages">
  chatId: Id<"chats">
  text: string
}

/** ⌘K palette that searches the user's message history. */
export function SearchCommand({
  open,
  onOpenChange,
  query,
  onQueryChange,
  hits,
  onSelect,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  query: string
  onQueryChange: (value: string) => void
  hits: SearchHit[] | undefined
  onSelect: (chatId: Id<"chats">) => void
}) {
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        placeholder="Search all messages…"
        value={query}
        onValueChange={onQueryChange}
      />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        {hits && hits.length > 0 && (
          <CommandGroup heading="Results">
            {hits.map((hit) => (
              <CommandItem key={hit._id} onSelect={() => onSelect(hit.chatId)}>
                <ChatCircle className="mr-2 size-4" />
                <span className="line-clamp-1">{hit.text}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  )
}
