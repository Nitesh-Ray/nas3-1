import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'

// shadcn/ui ka Badge: cva se variants (ek jagah style, kai jagah use)
const badgeVariants = cva(
  'inline-flex items-center gap-1 border-2 border-line px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider',
  {
    variants: {
      variant: {
        default: 'bg-paper text-ink',
        mint: 'bg-mint text-black',
        cobalt: 'bg-cobalt text-white',
        alert: 'bg-alert text-white',
        volt: 'bg-volt text-black',
        ink: 'bg-ink text-paper',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

export function Badge({
  className,
  variant,
  ...props
}: ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
