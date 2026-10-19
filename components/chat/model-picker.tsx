"use client"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MODEL_SUGGESTIONS } from "@/lib/models"
import { cn } from "@/lib/utils"

/** Dropdown for choosing the OpenRouter model for the current chat. */
export function ModelPicker({
  value,
  onChange,
  className,
}: {
  value: string
  onChange: (modelId: string) => void
  className?: string
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "h-9 rounded-xl border-border/60 bg-background/50 px-3 font-medium backdrop-blur-md hover:bg-muted/80",
            className
          )}
        >
          <span className="max-w-[120px] truncate">{value}</span>
          <span className="ml-2 size-1.5 rounded-full bg-hl-green shadow-[0_0_8px_rgba(141,161,1,0.5)]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-64 rounded-xl border-border/50 bg-popover/95 p-1.5 shadow-xl backdrop-blur-xl"
      >
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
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
  )
}
