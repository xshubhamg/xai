"use client"

import {
  ArrowsClockwise,
  ChatCircle,
  ChatsTeardrop,
  Check,
  Compass,
  Copy,
  Export,
  Image as ImageIcon,
  MagnifyingGlass,
  PaperPlaneRight,
  Plus,
  SignOut,
  ThumbsDown,
  ThumbsUp,
  Trash,
} from "@phosphor-icons/react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useAction, useMutation, useQuery } from "convex/react"

import { api } from "@/convex/_generated/api"
import type { Id } from "@/convex/_generated/dataModel"
import { MessageMarkdown } from "@/components/chat/message-markdown"
import { ThemeToggle } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { authClient } from "@/lib/auth-client"
import { DEFAULT_MODEL_ID, MODEL_SUGGESTIONS } from "@/lib/models"
import { cn } from "@/lib/utils"

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  const onCopy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      title="Copy"
      className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      onClick={onCopy}
    >
      {copied ? (
        <Check className="size-4 text-green-500" />
      ) : (
        <Copy className="size-4" />
      )}
    </button>
  )
}

export function ChatApp() {
  const router = useRouter()
  const viewer = useQuery(api.users.viewer)
  const chats = useQuery(api.chats.list, viewer ? {} : "skip")
  const settings = useQuery(api.settings.get, viewer ? {} : "skip")
  const [activeChatId, setActiveChatId] = useState<Id<"chats"> | null>(null)
  const [draftModelId, setDraftModelId] = useState<string | null>(null)
  const effectiveChatId = useMemo(() => {
    if (!viewer || !chats?.length) {
      return null
    }
    if (activeChatId && chats.some((chat) => chat._id === activeChatId)) {
      return activeChatId
    }
    return chats[0]!._id
  }, [activeChatId, chats, viewer])
  const messages = useQuery(
    api.messages.listByChat,
    effectiveChatId ? { chatId: effectiveChatId, limit: 120 } : "skip"
  )

  const createChat = useMutation(api.chats.create)
  const updateChatModel = useMutation(api.chats.updateModel)
  const completeTurn = useAction(api.ai.completeTurn)
  const regenerate = useAction(api.ai.regenerate)
  const removeChat = useMutation(api.chats.remove)
  const genUpload = useMutation(api.files.generateUploadUrl)
  const registerUpload = useMutation(api.files.registerUpload)

  const [draft, setDraft] = useState("")
  const [pending, setPending] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQ, setSearchQ] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [images, setImages] = useState<Id<"_storage">[]>([])
  const bottomRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setSearchOpen((open) => !open)
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQ.trim()), 320)
    return () => clearTimeout(t)
  }, [searchQ])

  const searchHits = useQuery(
    api.messages.search,
    viewer && debouncedSearch.length > 0
      ? { query: debouncedSearch, limit: 10 }
      : "skip"
  )

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages?.length, pending])

  const activeChat = useMemo(() => {
    if (!chats || !effectiveChatId) {
      return null
    }
    return chats.find((c) => c._id === effectiveChatId) ?? null
  }, [chats, effectiveChatId])

  const selectedModelId =
    activeChat?.modelId ?? draftModelId ?? settings?.modelId ?? DEFAULT_MODEL_ID

  async function onSignOut() {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/sign-in")
          router.refresh()
        },
      },
    })
  }

  const onPickImage = useCallback(
    async (file: File | null) => {
      if (!file || !viewer) {
        return
      }
      const uploadUrl = await genUpload()
      const res = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type || "application/octet-stream" },
        body: file,
      })
      const data = (await res.json()) as { storageId?: Id<"_storage"> }
      const sid = data.storageId
      if (sid) {
        await registerUpload({ storageId: sid })
        setImages((prev) => [...prev, sid])
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    },
    [genUpload, registerUpload, viewer]
  )

  async function onSend() {
    if (!viewer || pending) {
      return
    }
    const text = draft.trim()
    if (!text && images.length === 0) {
      return
    }
    setPending(true)
    setDraft("")
    const toSend = [...images]
    setImages([])
    try {
      let chatId = effectiveChatId
      if (!chatId) {
        chatId = await createChat({ modelId: selectedModelId })
        setActiveChatId(chatId)
      }
      await completeTurn({
        chatId,
        userText: text,
        imageStorageIds: toSend.length ? toSend : undefined,
      })
    } catch (error) {
      console.error("Failed to send message:", error)
    } finally {
      setPending(false)
    }
  }

  async function onNewChat() {
    if (!viewer) {
      return
    }
    const id = await createChat({ modelId: selectedModelId })
    setActiveChatId(id)
  }

  async function onSelectModel(modelId: string) {
    if (activeChat) {
      await updateChatModel({ chatId: activeChat._id, modelId })
      return
    }
    setDraftModelId(modelId)
  }

  async function onRegenerate(messageId: Id<"messages">) {
    if (!effectiveChatId || pending) return
    setPending(true)
    try {
      await regenerate({ chatId: effectiveChatId, messageId })
    } finally {
      setPending(false)
    }
  }

  async function onDeleteChat(chatId: Id<"chats">) {
    if (!viewer) return
    const isDeletingActive = chatId === activeChatId
    await removeChat({ chatId })
    if (isDeletingActive) {
      setActiveChatId(null)
    }
  }

  if (viewer === undefined) {
    return (
      <div className="flex min-h-svh items-center justify-center p-8 text-sm text-muted-foreground">
        Loading…
      </div>
    )
  }

  if (viewer === null) {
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

  const isEmpty = !messages || messages.length === 0

  return (
    <div className="landing-shell flex h-svh w-full max-w-full flex-col overflow-hidden selection:bg-primary/20 md:flex-row">
      <aside className="hidden h-svh w-72 shrink-0 flex-col border-r border-border/50 bg-card/20 backdrop-blur-md md:flex">
        <div className="flex items-center gap-3 border-b border-border/40 bg-background/40 px-5 py-4">
          <div className="landing-badge flex size-8 items-center justify-center rounded-lg shadow-sm">
            <ChatsTeardrop className="size-5 text-primary" weight="duotone" />
          </div>
          <span className="font-heading font-semibold tracking-tight text-foreground/80">
            Threads
          </span>
        </div>
        <ChatSidebarList
          chats={chats ?? []}
          activeChatId={activeChatId}
          onSelect={setActiveChatId}
          onNew={onNewChat}
          onDelete={onDeleteChat}
        />
      </aside>

      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-50 flex items-center gap-2 border-b border-border/40 bg-background/80 px-4 py-2.5 shadow-sm backdrop-blur-xl">
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="hover:bg-primary/10 hover:text-primary md:hidden"
              >
                <ChatsTeardrop className="size-5" weight="duotone" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-72 border-r-border/50 bg-card/95 p-0 backdrop-blur-xl"
            >
              <SheetHeader className="border-b border-border/50 px-4 py-4 text-left">
                <SheetTitle className="flex items-center gap-2 font-heading text-lg">
                  <ChatsTeardrop
                    className="size-6 text-primary"
                    weight="duotone"
                  />
                  Chats
                </SheetTitle>
              </SheetHeader>
              <ChatSidebarList
                chats={chats ?? []}
                activeChatId={activeChatId}
                onSelect={(id) => {
                  setActiveChatId(id)
                }}
                onNew={onNewChat}
                onDelete={onDeleteChat}
              />
            </SheetContent>
          </Sheet>

          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="landing-badge hidden size-8 items-center justify-center rounded-lg shadow-sm sm:flex">
              <ChatCircle className="size-5 text-primary" weight="duotone" />
            </div>
            <h1 className="truncate font-heading text-base font-semibold tracking-tight text-foreground/90">
              {activeChat?.title ?? "Select or start a chat"}
            </h1>
          </div>

          <div className="ml-auto flex items-center gap-1.5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-xl border-border/60 bg-background/50 px-3 font-medium backdrop-blur-md hover:bg-muted/80"
                >
                  <span className="max-w-[120px] truncate">
                    {selectedModelId}
                  </span>
                  <div className="ml-2 size-1.5 rounded-full bg-hl-green shadow-[0_0_8px_rgba(141,161,1,0.5)]"></div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-64 rounded-xl border-border/50 bg-popover/95 p-1.5 shadow-xl backdrop-blur-xl"
              >
                <DropdownMenuRadioGroup
                  value={selectedModelId}
                  onValueChange={(value) => {
                    void onSelectModel(value)
                  }}
                >
                  {MODEL_SUGGESTIONS.map((modelId) => (
                    <DropdownMenuRadioItem
                      key={modelId}
                      value={modelId}
                      className="cursor-pointer rounded-lg py-2"
                    >
                      {modelId}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="outline"
              size="sm"
              className="relative hidden h-9 w-10 justify-start rounded-xl border-border/60 bg-background/50 px-3 font-normal text-muted-foreground backdrop-blur-md transition-colors hover:bg-muted/80 sm:flex md:w-48"
              onClick={() => setSearchOpen(true)}
            >
              <MagnifyingGlass className="size-4 md:mr-2" />
              <span className="hidden md:inline">Search messages…</span>
              <kbd className="pointer-events-none absolute top-[0.4rem] right-[0.4rem] hidden h-5.5 items-center gap-1 rounded border border-border/50 bg-muted px-1.5 font-mono text-[9px] font-bold opacity-80 select-none sm:flex">
                ⌘K
              </kbd>
            </Button>

            <CommandDialog open={searchOpen} onOpenChange={setSearchOpen}>
              <CommandInput
                placeholder="Search all messages…"
                value={searchQ}
                onValueChange={setSearchQ}
              />
              <CommandList>
                <CommandEmpty>No results found.</CommandEmpty>
                {searchHits && searchHits.length > 0 && (
                  <CommandGroup heading="Results">
                    {searchHits.map((m) => (
                      <CommandItem
                        key={m._id}
                        onSelect={() => {
                          setActiveChatId(m.chatId)
                          setSearchOpen(false)
                          setSearchQ("")
                        }}
                      >
                        <ChatCircle className="mr-2 size-4" />
                        <span className="line-clamp-1">{m.text}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
              </CommandList>
            </CommandDialog>

            <Button variant="outline" size="icon" asChild title="Settings">
              <Link href="/settings">
                <span className="sr-only">Settings</span>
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

        <ScrollArea className="min-h-0 flex-1">
          {isEmpty ? (
            <div className="flex min-h-[calc(100svh-140px)] flex-col items-center justify-center px-6">
              <div className="mb-10 flex flex-col items-center gap-5 text-center">
                <div className="landing-badge flex size-16 items-center justify-center rounded-2xl border-primary/20 bg-primary/5 shadow-lg">
                  <ChatCircle
                    className="size-10 text-primary"
                    weight="duotone"
                  />
                </div>
                <div className="space-y-2">
                  <h2 className="font-heading text-3xl font-semibold tracking-tight">
                    How can I help you today?
                  </h2>
                  <p className="font-medium text-muted-foreground">
                    Start a new conversation or select a thread from the
                    sidebar.
                  </p>
                </div>
              </div>
              <ChatInput
                isCentered
                images={images}
                draft={draft}
                setDraft={setDraft}
                pending={pending}
                onSend={onSend}
                onPickImage={onPickImage}
                fileInputRef={fileInputRef}
              />
            </div>
          ) : (
            <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 pb-32">
              {(messages ?? []).map((m) => (
                <div
                  key={m._id}
                  className={cn(
                    "flex flex-col gap-3",
                    m.role === "user" ? "items-end" : "items-start"
                  )}
                >
                  <div
                    className={cn(
                      "transition-all duration-300",
                      m.role === "user"
                        ? "landing-message max-w-[85%] self-end rounded-2xl rounded-tr-sm border-transparent bg-[#9fb67e] text-[#2f363d] shadow-sm md:max-w-[80%]"
                        : "w-full self-start text-foreground/90"
                    )}
                  >
                    {m.role === "assistant" ? (
                      <div className="space-y-4 py-2">
                        <MessageMarkdown>{m.text}</MessageMarkdown>
                        <div className="flex items-center gap-1 border-t border-border/10 pt-3 opacity-50 transition-opacity hover:opacity-100">
                          <CopyButton text={m.text} />
                          <button
                            title="Good response"
                            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          >
                            <ThumbsUp className="size-4" />
                          </button>
                          <button
                            title="Bad response"
                            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          >
                            <ThumbsDown className="size-4" />
                          </button>
                          <button
                            title="Share"
                            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          >
                            <Export className="size-4" />
                          </button>
                          <button
                            title="Regenerate"
                            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                            disabled={pending}
                            onClick={() => void onRegenerate(m._id)}
                          >
                            <ArrowsClockwise
                              className={cn(
                                "size-4",
                                pending && "animate-spin"
                              )}
                            />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-base font-medium whitespace-pre-wrap">
                        {m.text}
                      </p>
                    )}
                    {m.imageStorageIds?.length ? (
                      <div className="mt-3 flex flex-wrap gap-2 border-t border-black/10 pt-3">
                        {m.imageStorageIds.map((sid) => (
                          <div
                            key={sid}
                            className="rounded-md bg-black/10 px-2 py-1 text-[10px] font-bold tracking-wider text-black/80 uppercase"
                          >
                            Attachment
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
              {pending && (
                <div className="flex animate-in flex-col items-start gap-3 duration-300 fade-in slide-in-from-bottom-2">
                  <div className="flex items-center gap-2.5 py-3">
                    <div className="flex gap-1.5">
                      <div className="size-1.5 animate-bounce rounded-full bg-primary/50 [animation-delay:-0.3s]"></div>
                      <div className="size-1.5 animate-bounce rounded-full bg-primary/50 [animation-delay:-0.15s]"></div>
                      <div className="size-1.5 animate-bounce rounded-full bg-primary/50"></div>
                    </div>
                    <span className="text-xs font-semibold tracking-wide text-muted-foreground/60 uppercase">
                      Thinking
                    </span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </ScrollArea>

        <footer className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 bg-gradient-to-t from-background via-background/90 to-transparent p-4 md:p-6">
          <div className="pointer-events-auto mx-auto max-w-4xl">
            {!isEmpty && (
              <ChatInput
                images={images}
                draft={draft}
                setDraft={setDraft}
                pending={pending}
                onSend={onSend}
                onPickImage={onPickImage}
                fileInputRef={fileInputRef}
              />
            )}
          </div>
        </footer>
      </div>
    </div>
  )
}

function ChatInput({
  isCentered = false,
  images,
  draft,
  setDraft,
  pending,
  onSend,
  onPickImage,
  fileInputRef,
}: {
  isCentered?: boolean
  images: Id<"_storage">[]
  draft: string
  setDraft: (v: string) => void
  pending: boolean
  onSend: () => void
  onPickImage: (file: File | null) => void
  fileInputRef: React.RefObject<HTMLInputElement | null>
}) {
  return (
    <div
      className={cn(
        "flex w-full flex-col gap-3",
        isCentered ? "max-w-2xl" : "w-full"
      )}
    >
      <div className="relative">
        {images.length > 0 && (
          <div className="absolute -top-12 left-0 flex animate-in flex-wrap gap-2 fade-in slide-in-from-bottom-2">
            {images.map((id) => (
              <div
                key={id}
                className="flex items-center gap-1.5 rounded-lg border border-primary/20 bg-primary/10 px-2.5 py-1 text-[10px] font-bold tracking-wider text-primary uppercase shadow-sm backdrop-blur-md"
              >
                <ImageIcon className="size-3" weight="bold" />
                Image Ready
              </div>
            ))}
          </div>
        )}

        <div
          className={cn(
            "flex flex-col gap-2 rounded-2xl border border-border/60 bg-card/80 p-2 shadow-xl shadow-black/5 backdrop-blur-xl transition-all duration-300 focus-within:border-primary/40 focus-within:shadow-primary/5",
            isCentered ? "p-3" : "p-2"
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => void onPickImage(e.target.files?.[0] ?? null)}
          />

          <Textarea
            rows={isCentered ? 4 : 1}
            placeholder="Message xai..."
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className={cn(
              "flex-1 resize-none border-none bg-transparent px-3 py-2 font-medium text-foreground placeholder:text-muted-foreground/60 focus-visible:ring-0",
              isCentered ? "min-h-[120px] text-lg" : "min-h-[44px] text-base"
            )}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                void onSend()
              }
            }}
          />

          <div className="flex items-center justify-between px-1 pb-1">
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-9 rounded-xl text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                onClick={() => fileInputRef.current?.click()}
                title="Upload Image"
              >
                <ImageIcon className="size-5" weight="duotone" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-9 rounded-xl text-muted-foreground transition-colors hover:bg-hl-aqua/10 hover:text-hl-aqua"
                title="Discovery"
              >
                <Compass className="size-5" weight="duotone" />
              </Button>
            </div>

            <div className="flex items-center gap-3">
              {draft.length > 0 && (
                <span className="hidden text-[10px] font-bold tracking-widest text-muted-foreground/40 uppercase sm:block">
                  {draft.length} chars
                </span>
              )}
              <Button
                type="button"
                size="icon"
                className="size-9 rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:scale-105 hover:bg-primary/90 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
                disabled={pending || (!draft.trim() && images.length === 0)}
                onClick={() => void onSend()}
                title="Send Message"
              >
                <PaperPlaneRight className="size-5" weight="fill" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {!isCentered && (
        <div className="flex items-center justify-center gap-4 px-4 text-[9px] font-bold tracking-[0.2em] text-muted-foreground/50 uppercase">
          <span>OpenRouter</span>
          <div className="size-1 rounded-full bg-border/60"></div>
          <span>Multimodal</span>
          <div className="size-1 rounded-full bg-border/60"></div>
          <span>Search-ready</span>
        </div>
      )}
    </div>
  )
}

function ChatSidebarList({
  chats,
  activeChatId,
  onSelect,
  onNew,
  onDelete,
}: {
  chats: Array<{ _id: Id<"chats">; title: string; updatedAt: number }>
  activeChatId: Id<"chats"> | null
  onSelect: (id: Id<"chats">) => void
  onNew: () => void
  onDelete: (id: Id<"chats">) => void
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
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
          {chats.map((c) => (
            <li key={c._id} className="group relative">
              <button
                type="button"
                onClick={() => onSelect(c._id)}
                className={cn(
                  "w-full rounded-xl px-3 py-2.5 pr-10 text-left text-sm transition-all duration-200 hover:bg-muted/60",
                  activeChatId === c._id
                    ? "bg-primary/10 font-semibold text-primary shadow-sm ring-1 ring-primary/20"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span className="line-clamp-1">{c.title}</span>
              </button>
              <button
                type="button"
                title="Delete chat"
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete(c._id)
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
