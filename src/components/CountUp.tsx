import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/utils'

// Number 0 se target tak ginta hua chadhta hai (GSAP)
export default function CountUp({
  value,
  decimals = 1,
  prefix = '',
  suffix = '',
}: {
  value: number
  decimals?: number
  prefix?: string
  suffix?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const fmt = (n: number) =>
    `${prefix}${n.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    const state = { v: 0 }
    el.textContent = fmt(0)
    const tween = gsap.to(state, {
      v: value,
      duration: 1.2,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = fmt(state.v)
      },
    })
    return () => {
      tween.kill()
      el.textContent = fmt(value)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, decimals, prefix, suffix])

  return <span ref={ref}>{fmt(value)}</span>
}
