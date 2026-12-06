import { cn } from "@/lib/utils"

/**
 * The mark: an ink tile holding two crossing strokes (the exchange) with a
 * signal dot at the top right. Colours come from the semantic tokens so the mark
 * themes with the rest of the app — see BRAND.md.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <path
        d="M11 11 21 21M21 11 11 21"
        className="stroke-primary-foreground"
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="23.6" cy="8.4" r="2.1" className="fill-primary-foreground" />
    </svg>
  )
}

/**
 * Mark plus wordmark. `showSuffix` renders the small uppercase "workspace"
 * kicker used in the product chrome.
 */
export function Logo({
  className,
  markClassName,
  showSuffix = false,
}: {
  className?: string
  markClassName?: string
  showSuffix?: boolean
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className={cn("size-8", markClassName)} />
      <span className="flex flex-col leading-none">
        <span className="font-heading text-lg font-semibold tracking-tight">
          xai
        </span>
        {showSuffix ? (
          <span className="mt-1 font-sans text-[9px] font-medium tracking-[0.25em] text-muted-foreground uppercase">
            workspace
          </span>
        ) : null}
      </span>
    </span>
  )
}
