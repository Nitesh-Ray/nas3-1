import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

// shadcn ka standard helper: classes jodta hai aur Tailwind ke conflicts (p-2 vs p-4) hal karta hai
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Jinhone OS me "reduce motion" on kiya hai, unke liye animations band
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
