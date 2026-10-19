"use client"

/** Animated indicator shown while the assistant is composing a reply. */
export function TypingIndicator() {
  return (
    <div className="flex animate-in flex-col items-start gap-3 duration-300 fade-in slide-in-from-bottom-2">
      <div className="flex items-center gap-2.5 py-3">
        <div className="flex gap-1.5">
          <div className="size-1.5 animate-bounce rounded-full bg-primary/50 [animation-delay:-0.3s]" />
          <div className="size-1.5 animate-bounce rounded-full bg-primary/50 [animation-delay:-0.15s]" />
          <div className="size-1.5 animate-bounce rounded-full bg-primary/50" />
        </div>
        <span className="text-xs font-semibold tracking-wide text-muted-foreground/60 uppercase">
          Thinking
        </span>
      </div>
    </div>
  )
}
