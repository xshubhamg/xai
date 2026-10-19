"use client"

import {
  Compass,
  Image as ImageIcon,
  PaperPlaneRight,
} from "@phosphor-icons/react"
import { useRef } from "react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import type { Id } from "@/convex/_generated/dataModel"
import { cn } from "@/lib/utils"

/** Message composer with attachment chips, image upload, and send. */
export function ChatComposer({
  centered = false,
  images,
  draft,
  onDraftChange,
  pending,
  onSend,
  onPickImage,
}: {
  centered?: boolean
  images: Id<"_storage">[]
  draft: string
  onDraftChange: (value: string) => void
  pending: boolean
  onSend: () => void
  onPickImage: (file: File | null) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-3",
        centered ? "max-w-2xl" : "w-full"
      )}
    >
      <div className="relative">
        {images.length > 0 && (
          <div className="absolute -top-12 left-0 flex animate-in flex-wrap gap-2 duration-300 fade-in slide-in-from-bottom-2">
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
            "flex flex-col gap-2 rounded-2xl border border-border/60 bg-card/80 shadow-xl shadow-black/5 backdrop-blur-xl transition-all duration-300 focus-within:border-primary/40 focus-within:shadow-primary/5",
            centered ? "p-3" : "p-2"
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              void onPickImage(event.target.files?.[0] ?? null)
              event.target.value = ""
            }}
          />

          <Textarea
            rows={centered ? 4 : 1}
            placeholder="Message xai..."
            value={draft}
            onChange={(event) => onDraftChange(event.target.value)}
            className={cn(
              "flex-1 resize-none border-none bg-transparent px-3 py-2 font-medium text-foreground placeholder:text-muted-foreground/60 focus-visible:ring-0",
              centered ? "min-h-[120px] text-lg" : "min-h-[44px] text-base"
            )}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault()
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
                onClick={() => inputRef.current?.click()}
                title="Upload image"
                aria-label="Upload image"
              >
                <ImageIcon className="size-5" weight="duotone" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-9 rounded-xl text-muted-foreground transition-colors hover:bg-hl-aqua/10 hover:text-hl-aqua"
                title="Discovery"
                aria-label="Discovery"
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
                title="Send message"
                aria-label="Send message"
              >
                <PaperPlaneRight className="size-5" weight="fill" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {!centered && (
        <div className="flex items-center justify-center gap-4 px-4 text-[9px] font-bold tracking-[0.2em] text-muted-foreground/50 uppercase">
          <span>OpenRouter</span>
          <div className="size-1 rounded-full bg-border/60" />
          <span>Multimodal</span>
          <div className="size-1 rounded-full bg-border/60" />
          <span>Search-ready</span>
        </div>
      )}
    </div>
  )
}
