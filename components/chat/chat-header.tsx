"use client"

import {
  ChatCircle,
  ChatsTeardrop,
  MagnifyingGlass,
  SignOut,
} from "@phosphor-icons/react"
import Link from "next/link"

import { ModelPicker } from "@/components/chat/model-picker"
import { ThemeToggle } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"

/** Top bar: sidebar trigger, chat title, model picker, search, settings, sign out. */
export function ChatHeader({
  title,
  selectedModelId,
  onSelectModel,
  onOpenSearch,
  onOpenSidebar,
  onSignOut,
}: {
  title: string
  selectedModelId: string
  onSelectModel: (modelId: string) => void
  onOpenSearch: () => void
  onOpenSidebar: () => void
  onSignOut: () => void
}) {
  return (
    <header className="sticky top-0 z-50 flex items-center gap-2 border-b border-border/40 bg-background/80 px-4 py-2.5 shadow-sm backdrop-blur-xl">
      <Button
        variant="ghost"
        size="icon"
        className="hover:bg-primary/10 hover:text-primary md:hidden"
        aria-label="Open chat list"
        onClick={onOpenSidebar}
      >
        <ChatsTeardrop className="size-5" weight="duotone" />
      </Button>

      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="landing-badge hidden size-8 items-center justify-center rounded-lg shadow-sm sm:flex">
          <ChatCircle className="size-5 text-primary" weight="duotone" />
        </div>
        <h1 className="truncate font-heading text-base font-semibold tracking-tight text-foreground/90">
          {title}
        </h1>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <ModelPicker value={selectedModelId} onChange={onSelectModel} />

        <Button
          variant="outline"
          size="sm"
          className="relative hidden h-9 w-10 justify-start rounded-xl border-border/60 bg-background/50 px-3 font-normal text-muted-foreground backdrop-blur-md transition-colors hover:bg-muted/80 sm:flex md:w-48"
          aria-label="Search messages"
          onClick={onOpenSearch}
        >
          <MagnifyingGlass className="size-4 md:mr-2" />
          <span className="hidden md:inline">Search messages…</span>
          <kbd className="pointer-events-none absolute top-[0.4rem] right-[0.4rem] hidden h-5 items-center gap-1 rounded border border-border/50 bg-muted px-1.5 font-mono text-[9px] font-bold opacity-80 select-none sm:flex">
            ⌘K
          </kbd>
        </Button>

        <Button variant="outline" size="icon" asChild title="Settings">
          <Link href="/settings" aria-label="Settings">
            <span aria-hidden className="text-xs font-medium">
              ⚙
            </span>
          </Link>
        </Button>

        <ThemeToggle />

        <Button
          variant="ghost"
          size="icon"
          onClick={onSignOut}
          title="Sign out"
        >
          <SignOut className="size-5" weight="bold" />
        </Button>
      </div>
    </header>
  )
}
