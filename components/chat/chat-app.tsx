"use client"

import { ChatsTeardrop } from "@phosphor-icons/react"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"

import { ChatComposer } from "@/components/chat/chat-composer"
import { ChatEmptyState } from "@/components/chat/chat-empty-state"
import { ChatHeader } from "@/components/chat/chat-header"
import { ChatMessage } from "@/components/chat/chat-message"
import { ChatSidebar } from "@/components/chat/chat-sidebar"
import { SearchCommand } from "@/components/chat/search-command"
import { TypingIndicator } from "@/components/chat/typing-indicator"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useChatSession } from "@/hooks/use-chat-session"
import { useKeyboardShortcut } from "@/hooks/use-keyboard-shortcut"

export function ChatApp() {
  const session = useChatSession()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const scrollAnchorRef = useRef<HTMLDivElement>(null)

  useKeyboardShortcut("k", () => session.setSearchOpen((open) => !open), {
    mod: true,
  })

  useEffect(() => {
    scrollAnchorRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [session.messages?.length, session.pending])

  if (session.viewer === undefined) {
    return (
      <div className="flex min-h-svh items-center justify-center p-8 text-sm text-muted-foreground">
        Loading…
      </div>
    )
  }

  if (session.viewer === null) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-8">
        <p className="text-sm text-muted-foreground">
          Sign in to use the chat.
        </p>
        <Button asChild>
          <Link href="/sign-in">Sign in</Link>
        </Button>
      </div>
    )
  }

  const { upload, actions, isEmpty } = session
  const chats = session.chats ?? []

  function renderComposer(centered: boolean) {
    return (
      <ChatComposer
        centered={centered}
        images={upload.images}
        draft={session.draft}
        onDraftChange={session.setDraft}
        pending={session.pending}
        onSend={actions.send}
        onPickImage={upload.pickImage}
      />
    )
  }

  return (
    <div className="landing-shell flex h-svh w-full max-w-full flex-col overflow-hidden selection:bg-primary/20 md:flex-row">
      <aside className="hidden h-svh w-72 shrink-0 flex-col border-r border-border/50 bg-card/20 backdrop-blur-md md:flex">
        <ChatSidebar
          chats={chats}
          activeChatId={session.activeChatId}
          onSelect={actions.setActiveChatId}
          onNew={actions.newChat}
          onDelete={actions.deleteChat}
          showHeader
        />
      </aside>

      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent
          side="left"
          className="w-72 border-r-border/50 bg-card/95 p-0 backdrop-blur-xl"
        >
          <SheetHeader className="border-b border-border/50 px-4 py-4 text-left">
            <SheetTitle className="flex items-center gap-2 font-heading text-lg">
              <ChatsTeardrop className="size-6 text-primary" weight="duotone" />
              Chats
            </SheetTitle>
          </SheetHeader>
          <ChatSidebar
            chats={chats}
            activeChatId={session.activeChatId}
            onSelect={(id) => {
              actions.setActiveChatId(id)
              setSidebarOpen(false)
            }}
            onNew={actions.newChat}
            onDelete={actions.deleteChat}
          />
        </SheetContent>
      </Sheet>

      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        <ChatHeader
          title={session.activeChat?.title ?? "Select or start a chat"}
          selectedModelId={session.selectedModelId}
          onSelectModel={actions.selectModel}
          onOpenSearch={() => session.setSearchOpen(true)}
          onOpenSidebar={() => setSidebarOpen(true)}
          onSignOut={actions.signOut}
        />

        <SearchCommand
          open={session.searchOpen}
          onOpenChange={session.setSearchOpen}
          query={session.searchQuery}
          onQueryChange={session.setSearchQuery}
          hits={session.searchHits}
          onSelect={actions.selectSearchHit}
        />

        <ScrollArea className="min-h-0 flex-1">
          {isEmpty ? (
            <ChatEmptyState composer={renderComposer(true)} />
          ) : (
            <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 pb-32">
              {(session.messages ?? []).map((message) => (
                <ChatMessage
                  key={message._id}
                  message={message}
                  pending={session.pending}
                  onRegenerate={actions.regenerateMessage}
                />
              ))}
              {session.pending && <TypingIndicator />}
              <div ref={scrollAnchorRef} />
            </div>
          )}
        </ScrollArea>

        <footer className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 bg-gradient-to-t from-background via-background/90 to-transparent p-4 md:p-6">
          <div className="pointer-events-auto mx-auto max-w-4xl">
            {!isEmpty && renderComposer(false)}
          </div>
        </footer>
      </div>
    </div>
  )
}
