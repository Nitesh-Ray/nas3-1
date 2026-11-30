import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'

// shadcn/ui ka Tooltip (Radix par bana), brutalist style ke saath
export const TooltipProvider = TooltipPrimitive.Provider
export const Tooltip = TooltipPrimitive.Root
export const TooltipTrigger = TooltipPrimitive.Trigger

export function TooltipContent({
  className,
  sideOffset = 8,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        sideOffset={sideOffset}
        className={cn(
          'z-50 max-w-xs border-[3px] border-line bg-paper px-3 py-2 text-xs leading-relaxed text-ink shadow-[4px_4px_0_var(--line)]',
          className,
        )}
        {...props}
      />
    </TooltipPrimitive.Portal>
  )
}
